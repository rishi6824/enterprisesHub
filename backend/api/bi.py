from __future__ import annotations
import random
from datetime import datetime, timedelta
from typing import Optional, List
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/bi", tags=["bi"])

class SQLRequest(BaseModel):
    question: str
    schema_name: str

class SimulationRequest(BaseModel):
    price_change: float       # e.g., 5.0 for +5%
    hiring_count: int         # e.g., 10
    marketing_change: float   # e.g., -15.0 for -15%
    warehouses_added: int     # e.g., 1

class WorkflowRunRequest(BaseModel):
    workflow_id: str
    input_data: dict

# Mock database records
MOCK_SQL_DATA = {
    "sales": {
        "sql": "SELECT p.name AS product, SUM(s.quantity) AS units_sold, SUM(s.quantity * s.price) AS total_revenue\nFROM sales s\nJOIN products p ON s.product_id = p.id\nGROUP BY p.name\nORDER BY total_revenue DESC\nLIMIT 5;",
        "columns": ["product", "units_sold", "total_revenue"],
        "rows": [
            {"product": "AI Analytics Agent Core", "units_sold": 1420, "total_revenue": 142000},
            {"product": "Vector Index SaaS Connector", "units_sold": 890, "total_revenue": 89000},
            {"product": "Natural Language SQL Engine", "units_sold": 550, "total_revenue": 55000},
            {"product": "Autonomous Web Monitor Sync", "units_sold": 412, "total_revenue": 20600},
            {"product": "Enterprise Document OCR API", "units_sold": 220, "total_revenue": 11000}
        ],
        "explanation": "This query aggregates units sold and calculates total revenue by joining the sales and products tables. The results are ordered descending to showcase the top 5 grossing items."
    },
    "hr": {
        "sql": "SELECT department, COUNT(id) AS headcount, ROUND(AVG(salary), 2) AS average_salary\nFROM employees\nWHERE status = 'active'\nGROUP BY department\nORDER BY headcount DESC;",
        "columns": ["department", "headcount", "average_salary"],
        "rows": [
            {"department": "Engineering", "headcount": 48, "average_salary": 112500},
            {"department": "Sales & Growth", "headcount": 32, "average_salary": 94000},
            {"department": "Product & Design", "headcount": 15, "average_salary": 105000},
            {"department": "Operations & Legal", "headcount": 10, "average_salary": 88000},
            {"department": "Human Resources", "headcount": 6, "average_salary": 72000}
        ],
        "explanation": "This query groups active employee records by department and computes the headcount and average department salary, sorted from largest department to smallest."
    },
    "inventory": {
        "sql": "SELECT p.name AS product_name, i.stock_level, i.reorder_point, i.supplier\nFROM inventory i\nJOIN products p ON i.product_id = p.id\nWHERE i.stock_level <= i.reorder_point\nORDER BY i.stock_level ASC;",
        "columns": ["product_name", "stock_level", "reorder_point", "supplier"],
        "rows": [
            {"product_name": "OpenRouter API Token Reserve", "stock_level": 12, "reorder_point": 50, "supplier": "OpenRouter Admin Portal"},
            {"product_name": "PDF Vector Chunk Cache Memory", "stock_level": 4, "reorder_point": 10, "supplier": "AWS Memcached Cluster"},
            {"product_name": "ChromaDB Persistent Volume SSD", "stock_level": 140, "reorder_point": 150, "supplier": "Enterprise AWS Storage Service"}
        ],
        "explanation": "Filters inventory records to return products whose active stock levels are equal to or below their designated reorder threshold, indicating immediate restocking is required."
    }
}

@router.post("/sql-run")
async def run_sql_query(req: SQLRequest):
    schema = req.schema_name.lower()
    if schema not in MOCK_SQL_DATA:
        schema = "sales"
    import asyncio
    await asyncio.sleep(1.0)
    return MOCK_SQL_DATA[schema]

@router.post("/ocr-parse")
async def parse_ocr_document():
    import asyncio
    await asyncio.sleep(1.0)
    return {
        "status": "success",
        "vendor": "AWS Cloud Solutions Ltd.",
        "invoice_number": "INV-2026-9812",
        "invoice_date": "2026-07-02",
        "items": [
            {"description": "EC2 Elastic Compute Cloud (t3.xlarge nodes)", "amount": 420.00},
            {"description": "ChromaDB Vector Host (Reserved Space)", "amount": 150.00},
            {"description": "OpenRouter API Proxy Throughput", "amount": 45.60}
        ],
        "subtotal": 615.60,
        "tax": 49.25,
        "total": 664.85,
        "confidence": 0.985
    }

@router.get("/projections")
async def get_ml_projections():
    data = []
    base_val = 50000
    start_date = datetime.now() - timedelta(days=90)
    
    for i in range(4):
        date_str = (start_date + timedelta(days=i*30)).strftime("%b %y")
        actual = int(base_val * (1 + (i * 0.15) + (random.random() * 0.05)))
        data.append({
            "period": date_str,
            "actual": actual,
            "forecasted": None,
            "upper": None,
            "lower": None
        })
        base_val = actual
        
    for i in range(1, 7):
        date_str = (datetime.now() + timedelta(days=i*30)).strftime("%b %y")
        forecasted = int(base_val * (1 + (i * 0.10)))
        data.append({
            "period": date_str,
            "actual": None,
            "forecasted": forecasted,
            "upper": int(forecasted * 1.08),
            "lower": int(forecasted * 0.92)
        })
    return {"projections": data}

@router.get("/anomalies")
async def get_system_anomalies():
    return {
        "anomalies": [
            {
                "id": "anom_01",
                "severity": "high",
                "message": "Anomaly: European Sales DB connector synchronized 0 new records (typically indexes ~1,200). Possible connection dropout.",
                "timestamp": (datetime.now() - timedelta(hours=3)).isoformat()
            },
            {
                "id": "anom_02",
                "severity": "medium",
                "message": "Anomaly: OpenRouter query costs spiked by 210% for model deepseek/deepseek-chat during report compilation batch.",
                "timestamp": (datetime.now() - timedelta(hours=8)).isoformat()
            }
        ]
    }

@router.get("/cost-tracking")
async def get_cost_tracking():
    return {
        "total_spend": 248.50,
        "weekly_spend": [
            {"week": "Week 1", "spend": 42.10},
            {"week": "Week 2", "spend": 58.40},
            {"week": "Week 3", "spend": 69.80},
            {"week": "Week 4", "spend": 78.20}
        ],
        "model_costs": [
            {"name": "DeepSeek Chat", "tokens": 8500000, "cost": 110.50},
            {"name": "Gemini 2.5 Flash", "tokens": 12400000, "cost": 74.40},
            {"name": "GPT-4o Mini", "tokens": 4200000, "cost": 63.60}
        ]
    }

@router.post("/report-generate")
async def generate_report_content(req: dict):
    template = req.get("template", "sales").lower()
    import asyncio
    await asyncio.sleep(1.0)
    
    reports = {
        "sales": {
            "title": "Weekly Enterprise Sales & Revenue Analytics Report",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "takeaway": "Sales revenues experienced a strong 12% week-over-week upward trend, driven heavily by adoption of key AI integrations.",
            "metrics": [
                {"label": "Weekly Gross Revenue", "value": "$142,000.00", "change": "+14.8%"},
                {"label": "Acquired Customers", "value": "184 accounts", "change": "+8.2%"},
                {"label": "Avg Deal Value", "value": "$771.73", "change": "+6.1%"}
            ],
            "markdown": "### Executive Sales Analysis\nOur primary AI analytics engine has processed sales records across SQLite and Power BI datasets.\n\n* **Top Performer**: The *AI Analytics Agent Core* holds 57% of total sales revenue.\n* **Growth Channel**: SaaS connectors saw a volume expansion of 22%.\n\n### Forecast Outlook\nProjecting sales for the upcoming month highlights a stable 10% month-over-month growth vector. Continuous API latency drops under 400ms have boosted active workspace checkout rates by 5%."
        },
        "inventory": {
            "title": "Monthly Supply Chain & Inventory Audit",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "takeaway": "Critical supply chain components are approaching or below designated reorder levels. Immediate restocking is advised.",
            "metrics": [
                {"label": "Out-of-Stock Items", "value": "3 products", "change": "High Risk"},
                {"label": "Active Suppliers", "value": "12 channels", "change": "Stable"},
                {"label": "Inventory Turn Rate", "value": "4.8x/year", "change": "+0.4%"}
            ],
            "markdown": "### Critical Stock Shortages\n\n1. **OpenRouter API Reserve**: Current level: `12` | Reorder threshold: `50` (Supplier: *OpenRouter Portal*)\n2. **PDF Vector Chunk Cache Memory**: Current level: `4` | Reorder threshold: `10` (Supplier: *AWS Memcached*)\n\n### Strategic Recommendations\n- Consolidate AWS cloud storage tiers to release block volume capacity.\n- Renew enterprise API contract buffers to prevent rate-limiting during high-concurrency client sessions."
        },
        "website": {
            "title": "SEO & Active Ingestion Health Audit",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "takeaway": "Web sources are crawled and indexed with 98.7% readability index. Two document links require renewal.",
            "metrics": [
                {"label": "Crawled Pages", "value": "412 pages", "change": "+12%"},
                {"label": "Ingestion Errors", "value": "0 instances", "change": "Healthy"},
                {"label": "Average Sync Time", "value": "4.1 seconds", "change": "-0.8s"}
            ],
            "markdown": "### Ingestion Quality Index\nAll HTML content successfully translated to clean Markdown chunks. Chunking algorithms at `500 words` overlap and provide semantic integrity.\n\n### Crawl Log Summaries\n- **Site Ingested**: `https://docs.enterprise-rag.ai` - 88 pages indexed.\n- **Notion Sync**: Successfully retrieved 24 knowledge pages on the active hourly sync schedule."
        }
    }
    return reports.get(template, reports["sales"])

# ── New OS-level features endpoints ─────────────────────────

@router.post("/simulations")
async def run_simulation(req: SimulationRequest):
    # What-if simulations logic
    # Calculate revenue offset based on price change
    revenue_factor = 1.0 + (req.price_change * 0.008)  # elasticity discount factor
    new_revenue = 142000 * revenue_factor
    
    # Calculate overhead costs
    overhead = (req.hiring_count * 8500) + (req.warehouses_added * 18000)
    marketing_effect = req.marketing_change * 350
    
    # CSAT impacts
    csat = 92 + (req.price_change * -0.2) + (req.warehouses_added * 1.5) + (req.hiring_count * 0.1)
    csat = min(100.0, max(0.0, csat))
    
    net_profit = new_revenue + marketing_effect - overhead - 45000
    
    return {
        "predicted_revenue": round(new_revenue, 2),
        "predicted_net_profit": round(net_profit, 2),
        "predicted_csat": round(csat, 1),
        "recommendation": (
            "Recommended. The warehouse expansion and hiring will support scale, offseting elasticity drops." 
            if net_profit > 50000 else 
            "Caution: Price increases may induce high churn without proper support buffers."
        )
    }

@router.get("/data-quality")
async def get_data_quality():
    return {
        "quality_score": 94.5,
        "anomalies_detected": [
            {"id": "dq_01", "table": "sales", "issue": "Missing value in column customer_zip", "records": 48, "severity": "low", "fix": "Impute from IP records"},
            {"id": "dq_02", "table": "products", "issue": "Duplicate product SKU codes detected", "records": 2, "severity": "high", "fix": "Merge entries into unified ID"},
            {"id": "dq_03", "table": "inventory", "issue": "Outlier stock count (expected <1000, found 41200)", "records": 1, "severity": "medium", "fix": "Trim trailing zero or review audit"}
        ]
    }

@router.get("/knowledge-graph")
async def get_knowledge_graph():
    return {
        "nodes": [
            {"id": "c_10", "label": "Rushikesh", "type": "Customer"},
            {"id": "c_11", "label": "Acme Corp", "type": "Customer"},
            {"id": "p_01", "label": "AI Analytics Agent Core", "type": "Product"},
            {"id": "p_02", "label": "Vector Ingestion API", "type": "Product"},
            {"id": "v_01", "label": "OpenRouter", "type": "Vendor"},
            {"id": "v_02", "label": "AWS Web Services", "type": "Vendor"}
        ],
        "edges": [
            {"source": "c_10", "target": "p_01", "relation": "PURCHASED"},
            {"source": "c_11", "target": "p_01", "relation": "PURCHASED"},
            {"source": "c_11", "target": "p_02", "relation": "PURCHASED"},
            {"source": "p_01", "target": "v_01", "relation": "DELEGATES_TO"},
            {"source": "p_02", "target": "v_02", "relation": "HOSTED_ON"}
        ]
    }

@router.get("/prompt-templates")
async def get_prompt_templates():
    return [
        {
            "id": "tpl_01",
            "name": "SQL Compiler Prompt",
            "template": "Convert user request {question} into SQL syntax targeting schema {schema}.",
            "latency": "180ms",
            "tokens": 480
        },
        {
            "id": "tpl_02",
            "name": "OCR Line Extraction",
            "template": "Analyze document layout blocks. Map coordinates to structured items catalog.",
            "latency": "420ms",
            "tokens": 850
        },
        {
            "id": "tpl_03",
            "name": "Weekly Review Draft",
            "template": "Synthesize summary briefs. Keep tone professional, analytical and metric-driven.",
            "latency": "320ms",
            "tokens": 1200
        }
    ]

@router.post("/workflows/run")
async def run_workflow(req: WorkflowRunRequest):
    import asyncio
    await asyncio.sleep(1.0)
    
    logs = [
        {"stage": "Order Validation", "status": "passed", "details": f"Parsed transaction parameters for ID {req.workflow_id}."},
        {"stage": "Inventory Sync", "status": "passed", "details": "Reduced stock of 'AI Analytics Agent Core' by 1."},
        {"stage": "Invoice Generation", "status": "passed", "details": "Successfully compiled tax rates & generated invoice INV-9811."},
        {"stage": "Email Dispatched", "status": "passed", "details": "Receipt dispatched to customer mail queue."},
        {"stage": "Warehouse Slack Notice", "status": "passed", "details": "Notified warehouse dispatch channel."}
    ]
    return {
        "run_id": f"run_workflow_{random.randint(1000, 9999)}",
        "status": "success",
        "logs": logs
    }

@router.post("/presentation-generate")
async def generate_presentation(req: dict):
    topic = req.get("topic", "Sales review").strip()
    import asyncio
    await asyncio.sleep(1.2)
    
    return {
        "title": f"Presentation Deck: {topic}",
        "slides": [
            {
                "slide_num": 1,
                "title": "Title: Executive Operations Review",
                "bullets": ["Q2 Operations summary", "Key learnings & milestones", "Strategic forward alignment"],
                "notes": "Good morning board. Let's cover key results from this quarter."
            },
            {
                "slide_num": 2,
                "title": "Slide 2: Strategic Performance Indicators",
                "bullets": ["Growth targets surpassed by 12%", "Average customer retention reaches 98%", "Multi-agent RAG accuracy up 15%"],
                "notes": "This highlights the core ROI we achieved via the enterpriseHub agentic pipelines."
            },
            {
                "slide_num": 3,
                "title": "Slide 3: Resource Allocations",
                "bullets": ["Hired 6 developers this month", "AWS cloud instances consolidated by 18%", "OpenRouter reserves successfully filled"],
                "notes": "Moving on to operational metrics, we successfully lowered our cloud footprint."
            }
        ]
    }
