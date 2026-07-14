import { useState } from 'react'
import axios from 'axios'
import { useToast } from './Toast'

export default function UrlInput({ onIndexed }) {
  const [url, setUrl] = useState('')
  const [name, setName] = useState('')
  const [maxPages, setMaxPages] = useState(30)
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!url) return
    const normalized = url.startsWith('http') ? url : `https://${url}`
    setLoading(true)
    try {
      await axios.post('/api/sources/website', {
        url: normalized,
        name: name || normalized,
        max_pages: maxPages,
      })
      toast('Website added! Crawling in the background…', 'success')
      setUrl(''); setName('')
      onIndexed?.()
    } catch (e) {
      toast(e.response?.data?.detail || 'Failed to add website.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="input-group">
        <label className="input-label">Website URL</label>
        <input
          className="input"
          placeholder="https://example.com"
          value={url}
          onChange={e => setUrl(e.target.value)}
          required
        />
      </div>
      <div className="grid-2">
        <div className="input-group">
          <label className="input-label">Name (optional)</label>
          <input
            className="input"
            placeholder="My Website"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </div>
        <div className="input-group">
          <label className="input-label">Max Pages</label>
          <input
            className="input"
            type="number"
            min={1} max={200}
            value={maxPages}
            onChange={e => setMaxPages(Number(e.target.value))}
          />
        </div>
      </div>
      <button className="btn btn-primary w-full" disabled={loading || !url}>
        {loading
          ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Crawling…</>
          : <>🌐 Crawl &amp; Index Website</>
        }
      </button>
    </form>
  )
}
