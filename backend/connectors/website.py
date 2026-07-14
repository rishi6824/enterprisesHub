from __future__ import annotations
import re
import time
import logging
from urllib.parse import urljoin, urlparse, urlencode
from collections import deque
from typing import Optional
import xml.etree.ElementTree as ET

import requests
from bs4 import BeautifulSoup

from config import settings

logger = logging.getLogger(__name__)

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (compatible; RAG-Bot/1.0; +https://github.com/ragbot)"
    )
}

# Tags that contain meaningful content
CONTENT_TAGS = {"p", "h1", "h2", "h3", "h4", "h5", "li", "td", "th", "article",
                "section", "main", "div", "span", "blockquote", "pre", "code"}

# Tags to strip completely
NOISE_TAGS = {"script", "style", "nav", "footer", "header", "aside",
              "noscript", "iframe", "form", "button", "input", "select"}


def _same_domain(base_url: str, target_url: str) -> bool:
    return urlparse(base_url).netloc == urlparse(target_url).netloc


def _normalize_url(url: str) -> str:
    parsed = urlparse(url)
    return parsed._replace(fragment="", query="").geturl()


def _fetch(url: str, timeout: int = None) -> Optional[requests.Response]:
    try:
        resp = requests.get(
            url,
            headers=HEADERS,
            timeout=timeout or settings.crawl_timeout,
            allow_redirects=True,
        )
        resp.raise_for_status()
        return resp
    except Exception as e:
        logger.warning(f"Failed to fetch {url}: {e}")
        return None


def _extract_text(html: str) -> str:
    soup = BeautifulSoup(html, "lxml")
    for tag in soup(list(NOISE_TAGS)):
        tag.decompose()
    texts = []
    for element in soup.find_all(CONTENT_TAGS):
        text = element.get_text(separator=" ", strip=True)
        if text and len(text) > 30:
            texts.append(text)
    return "\n".join(texts)


def _extract_title(html: str) -> str:
    soup = BeautifulSoup(html, "lxml")
    if soup.title and soup.title.string:
        return soup.title.string.strip()
    h1 = soup.find("h1")
    if h1:
        return h1.get_text(strip=True)
    return "Untitled"


def _parse_sitemap(base_url: str) -> list[str]:
    """Try to parse sitemap.xml and return list of URLs."""
    sitemap_url = urljoin(base_url, "/sitemap.xml")
    resp = _fetch(sitemap_url)
    if not resp or "xml" not in resp.headers.get("Content-Type", ""):
        return []
    try:
        root = ET.fromstring(resp.text)
        ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        return [loc.text for loc in root.findall(".//sm:loc", ns) if loc.text]
    except Exception:
        return []


def _extract_links(html: str, base_url: str) -> list[str]:
    soup = BeautifulSoup(html, "lxml")
    links = []
    for a in soup.find_all("a", href=True):
        href = a["href"]
        abs_url = urljoin(base_url, href)
        abs_url = _normalize_url(abs_url)
        if _same_domain(base_url, abs_url) and abs_url.startswith("http"):
            links.append(abs_url)
    return links


def crawl_website(start_url: str, max_pages: int = None) -> list[dict]:
    """
    BFS crawl of a website. Returns list of:
      { url, title, content, word_count }
    """
    max_pages = max_pages or settings.max_crawl_pages
    visited: set[str] = set()
    queue: deque[str] = deque()
    results: list[dict] = []

    start_url = _normalize_url(start_url)
    queue.append(start_url)

    # Pre-seed from sitemap
    sitemap_urls = _parse_sitemap(start_url)
    logger.info(f"Sitemap yielded {len(sitemap_urls)} URLs")
    for u in sitemap_urls[:max_pages]:
        if u not in visited:
            queue.append(u)

    while queue and len(results) < max_pages:
        url = queue.popleft()
        if url in visited:
            continue
        visited.add(url)

        resp = _fetch(url)
        if not resp:
            continue

        content_type = resp.headers.get("Content-Type", "")
        if "text/html" not in content_type:
            continue

        title = _extract_title(resp.text)
        content = _extract_text(resp.text)

        if len(content) < 100:
            continue

        word_count = len(content.split())
        results.append({
            "url": url,
            "title": title,
            "content": content,
            "word_count": word_count,
        })
        logger.info(f"[{len(results)}/{max_pages}] Crawled: {url} ({word_count} words)")

        for link in _extract_links(resp.text, start_url):
            if link not in visited:
                queue.append(link)

        time.sleep(settings.request_delay)

    logger.info(f"Crawl complete: {len(results)} pages from {start_url}")
    return results
