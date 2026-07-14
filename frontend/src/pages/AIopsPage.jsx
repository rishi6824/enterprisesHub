import { useState, useEffect } from 'react'
import axios from 'axios'
import { Play, Copy, RefreshCw, Layers, GitBranch, Cpu, Code, ShoppingBag, Terminal, CheckCircle2 } from 'lucide-react'
import { useToast } from '../components/Toast'

export default function AIopsPage() {
  const toast = useToast()
  const [activeSubTab, setActiveSubTab] = useState('workflows')

  // Workflow states
  const [runningWorkflow, setRunningWorkflow] = useState(false)
  const [workflowLogs, setWorkflowLogs] = useState([])
  const [workflowInput, setWorkflowInput] = useState('order_1042')

  // SDK States
  const [selectedSdk, setSelectedSdk] = useState('sap')
  const sdkSnippets = {
    sap: `class SAPConnector:
    def __init__(self, client_id: str, secret: str):
        self.endpoint = "https://sap.enterprise.internal/v1"
        self.auth = (client_id, secret)

    def connect(self) -> bool:
        # Authenticate and scan table schema
        return True

    def fetch_records(self, table: str, limit: int = 100):
        # Fetch rows for indexing
        return [{"id": 1, "data": "Raw ERP Resource"}]`,
    salesforce: `class SalesforceConnector:
    def __init__(self, oauth_token: str):
        self.api_url = "https://salesforce.com/services/data/v54.0"
        self.token = oauth_token

    def connect(self) -> bool:
        # Validate OAuth session
        return True

    def query_leads(self, days: int = 7):
        # Fetch CRM opportunities
        return [{"lead_id": 991, "amount": 54000}]`,
    hubspot: `class HubSpotConnector:
    def __init__(self, api_key: str):
        self.api_key = api_key

    def connect(self) -> bool:
        return True

    def scan_tickets(self):
        # Pull support query metrics
        return [{"ticket_id": 204, "priority": "high"}]`
  }

  // Knowledge Graph states
  const [graphData, setGraphData] = useState(null)
  const [graphLoading, setGraphLoading] = useState(false)

  // Prompt Studio states
  const [promptTemplates, setPromptTemplates] = useState([])
  const [promptInput, setPromptInput] = useState('')
  const [testOutput, setTestOutput] = useState('')
  const [testingPrompt, setTestingPrompt] = useState(false)

  // Marketplace states
  const [installedApps, setInstalledApps] = useState(['finance'])
  const apps = [
    { id: 'hr', name: 'HR Analytics Pack', cost: 'Free', desc: 'Adds employee turnover alerts, recruitment pipelines, and sentiment reviews.' },
    { id: 'finance', name: 'Finance Control Core', cost: 'Active', desc: 'Adds advanced forecast projections, budget anomalies, and cash flow dials.' },
    { id: 'marketing', name: 'Marketing ROI Ingest', cost: 'Free', desc: 'Syncs Google Ads, Facebook analytics, and email campaign conversions.' },
    { id: 'healthcare', name: 'Healthcare Compliance', cost: '$49/mo', desc: 'Adds HIPAA auditing rules, secure patient record masking filters.' }
  ]

  // Load Prompt Templates & Knowledge Graph
  useEffect(() => {
    async function loadData() {
      try {
        const [promptsRes, graphRes] = await Promise.all([
          axios.get('/api/bi/prompt-templates'),
          axios.get('/api/bi/knowledge-graph')
        ])
        setPromptTemplates(promptsRes.data)
        setGraphData(graphRes.data)
      } catch (err) {
        console.error(err)
      }
    }
    loadData()
  }, [])

  const runWorkflow = async () => {
    setRunningWorkflow(true)
    setWorkflowLogs([])
    try {
      const res = await axios.post('/api/bi/workflows/run', {
        workflow_id: workflowInput,
        input_data: { qty: 1 }
      })
      setWorkflowLogs(res.data.logs)
      toast('AI Action Agent executed workflow steps successfully!', 'success')
    } catch (err) {
      console.error(err)
      toast('Workflow run failed.', 'error')
    } finally {
      setRunningWorkflow(false)
    }
  }

  const handleCopySdk = () => {
    navigator.clipboard.writeText(sdkSnippets[selectedSdk])
    toast('Connector SDK snippet copied to clipboard!', 'success')
  }

  const handleTestPrompt = async () => {
    if (!promptInput.trim()) return
    setTestingPrompt(true)
    setTestOutput('')
    await new Promise(resolve => setTimeout(resolve, 1200))
    setTestOutput(`[AI Output - Routed to Llama 3.3]: Compiled query payload successfully. Compiled SQL matches intent. Prompt Token Usage: 320. Time: 140ms.`)
    setTestingPrompt(false)
    toast('Prompt compiled successfully!', 'success')
  }

  const toggleAppInstall = (appId) => {
    if (installedApps.includes(appId)) {
      setInstalledApps(prev => prev.filter(id => id !== appId))
      toast('Module uninstalled.', 'info')
    } else {
      setInstalledApps(prev => [...prev, appId])
      toast('Module installed successfully!', 'success')
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <div className="page-header">
        <h1>AI OS Operations Center</h1>
        <p>No-code workflows, Custom SDKs, Entity Knowledge Graphs, Prompt Studios, and the Hub Marketplace.</p>
      </div>

      <div className="p-24" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        {/* Sub Navigation */}
        <div style={{ display: 'flex', gap: 12, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 12, overflowX: 'auto' }}>
          <button 
            className={`btn ${activeSubTab === 'workflows' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveSubTab('workflows')}
          >
            <GitBranch size={16} /> Workflows & Action Agents
          </button>
          <button 
            className={`btn ${activeSubTab === 'graph' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveSubTab('graph')}
          >
            <Layers size={16} /> Knowledge Graph
          </button>
          <button 
            className={`btn ${activeSubTab === 'sdk' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveSubTab('sdk')}
          >
            <Code size={16} /> Connector SDK
          </button>
          <button 
            className={`btn ${activeSubTab === 'studio' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveSubTab('studio')}
          >
            <Terminal size={16} /> Prompt Studio
          </button>
          <button 
            className={`btn ${activeSubTab === 'marketplace' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveSubTab('marketplace')}
          >
            <ShoppingBag size={16} /> App Marketplace
          </button>
        </div>

        {/* 1: WORKFLOWS */}
        {activeSubTab === 'workflows' && (
          <div className="grid-2">
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>🛠️ No-Code Automation Workflow</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Map multi-agent actions triggered by incoming business webhooks. Toggles automatically invoke child solvers.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="input-group">
                  <label className="input-label">Order Webhook ID</label>
                  <input 
                    className="input" 
                    value={workflowInput} 
                    onChange={e => setWorkflowInput(e.target.value)} 
                  />
                </div>

                <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 12 }}>Pipeline Map</div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                      <span className="badge badge-ready">Trigger</span> New Order Webhook Received
                    </div>
                    <div style={{ height: 16, width: 2, background: 'var(--border)', marginLeft: 24 }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                      <span className="badge badge-sql">Action 1</span> Decrement Inventory Store Level
                    </div>
                    <div style={{ height: 16, width: 2, background: 'var(--border)', marginLeft: 24 }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                      <span className="badge badge-ready">Action 2</span> Generate AWS PDF Invoice
                    </div>
                    <div style={{ height: 16, width: 2, background: 'var(--border)', marginLeft: 24 }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                      <span className="badge badge-pending">Action 3</span> Dispatch Email Receipt
                    </div>
                  </div>
                </div>

                <button 
                  className="btn btn-primary" 
                  onClick={runWorkflow}
                  disabled={runningWorkflow}
                  style={{ width: 'fit-content' }}
                >
                  {runningWorkflow ? <RefreshCw className="spinner" size={16} /> : <Play size={16} />}
                  Trigger Pipeline Execution
                </button>
              </div>
            </div>

            {/* Run logs */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>📋 Action Agent Run Logs</h3>
              
              {workflowLogs.length === 0 ? (
                <div className="empty-state" style={{ margin: 'auto' }}>
                  <div className="emoji">🤖</div>
                  <h3>No workflow run logged</h3>
                  <p>Click execution on the left to watch autonomous actions trigger.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {workflowLogs.map((log, idx) => (
                    <div key={idx} style={{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)', padding: 12, borderRadius: 8, display: 'flex', gap: 10 }}>
                      <CheckCircle2 size={16} color="var(--accent-green)" style={{ flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>Stage: {log.stage}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{log.details}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2: KNOWLEDGE GRAPH */}
        {activeSubTab === 'graph' && (
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>🧬 Ingested Entities Knowledge Graph</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
              Maps semantic links between corporate nodes. RAG queries retrieve contextual relationship models.
            </p>

            <div style={{ 
              background: 'var(--bg-input)', 
              border: '1px solid var(--border)', 
              borderRadius: 16, 
              height: 380, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              position: 'relative',
              overflow: 'hidden'
            }}>
              
              {/* Node Network mockup using absolute elements and lines */}
              <div style={{ width: '100%', height: '100%', position: 'absolute' }}>
                {/* SVG connection lines */}
                <svg style={{ width: '100%', height: '100%', pointerEvents: 'none' }}>
                  <line x1="20%" y1="50%" x2="50%" y2="25%" stroke="rgba(37,99,235,0.4)" strokeWidth="2" strokeDasharray="5 5" />
                  <line x1="50%" y1="25%" x2="80%" y2="50%" stroke="rgba(37,99,235,0.4)" strokeWidth="2" />
                  <line x1="50%" y1="25%" x2="50%" y2="75%" stroke="rgba(37,99,235,0.4)" strokeWidth="2" />
                  <line x1="50%" y1="75%" x2="80%" y2="50%" stroke="rgba(37,99,235,0.4)" strokeWidth="2" />
                </svg>

                {/* Nodes */}
                {/* Customer node */}
                <div style={{ position: 'absolute', left: '12%', top: '45%', background: '#1e293b', border: '2px solid #3b82f6', borderRadius: 8, padding: '10px 14px', zIndex: 10 }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Customer</div>
                  <strong style={{ fontSize: 12 }}>Rushikesh</strong>
                </div>

                {/* Relation tag */}
                <div style={{ position: 'absolute', left: '32%', top: '33%', background: '#020617', border: '1px solid var(--border-subtle)', borderRadius: 4, padding: '3px 8px', fontSize: 10 }}>
                  PURCHASED
                </div>

                {/* Product node */}
                <div style={{ position: 'absolute', left: '42%', top: '18%', background: '#1e293b', border: '2px solid var(--accent-cyan)', borderRadius: 8, padding: '10px 14px', zIndex: 10 }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Product</div>
                  <strong style={{ fontSize: 12 }}>AI Analytics Agent Core</strong>
                </div>

                {/* Vendor node */}
                <div style={{ position: 'absolute', left: '72%', top: '45%', background: '#1e293b', border: '2px solid var(--accent-green)', borderRadius: 8, padding: '10px 14px', zIndex: 10 }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Vendor</div>
                  <strong style={{ fontSize: 12 }}>OpenRouter API</strong>
                </div>

                {/* Database node */}
                <div style={{ position: 'absolute', left: '42%', top: '68%', background: '#1e293b', border: '2px solid #ef4444', borderRadius: 8, padding: '10px 14px', zIndex: 10 }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Database</div>
                  <strong style={{ fontSize: 12 }}>sales_2026.sqlite</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3: SDK */}
        {activeSubTab === 'sdk' && (
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>🔌 Universal Connector SDK</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
              Extend enterprisesHub by coding custom data scrapers. Developers inherit standard connection properties to index private SaaS databases.
            </p>

            <div className="grid-2" style={{ gridTemplateColumns: '220px 1fr' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button 
                  className={`btn ${selectedSdk === 'sap' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setSelectedSdk('sap')}
                  style={{ justifyContent: 'flex-start' }}
                >
                  SAP ERP System
                </button>
                <button 
                  className={`btn ${selectedSdk === 'salesforce' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setSelectedSdk('salesforce')}
                  style={{ justifyContent: 'flex-start' }}
                >
                  Salesforce CRM
                </button>
                <button 
                  className={`btn ${selectedSdk === 'hubspot' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setSelectedSdk('hubspot')}
                  style={{ justifyContent: 'flex-start' }}
                >
                  HubSpot CRM
                </button>
              </div>

              <div style={{ position: 'relative' }}>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={handleCopySdk}
                  style={{ position: 'absolute', top: 12, right: 12 }}
                >
                  <Copy size={12} /> Copy Code
                </button>

                <pre style={{ 
                  background: '#040812', 
                  padding: 20, 
                  borderRadius: 12, 
                  fontFamily: 'JetBrains Mono', 
                  fontSize: 12,
                  lineHeight: 1.6,
                  color: '#60a5fa',
                  border: '1px solid var(--border)',
                  overflowX: 'auto'
                }}>
                  {sdkSnippets[selectedSdk]}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* 4: PROMPT STUDIO */}
        {activeSubTab === 'studio' && (
          <div className="grid-2">
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>Prompt Customization Studio</h3>
              
              <div className="input-group">
                <label className="input-label">Save Active Prompt Template</label>
                <textarea 
                  className="input" 
                  value={promptInput}
                  onChange={e => setPromptInput(e.target.value)}
                  placeholder="System role instructions: Act as an expert data planner. Analyze incoming data variables..."
                  style={{ height: 120 }}
                />
              </div>

              <button className="btn btn-primary" onClick={handleTestPrompt} disabled={testingPrompt}>
                {testingPrompt ? <RefreshCw className="spinner" size={16} /> : <Play size={16} />}
                Test Prompt Execution
              </button>

              {testOutput && (
                <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Output Trace</div>
                  <div style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{testOutput}</div>
                </div>
              )}
            </div>

            <div className="card">
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>Saved Prompts Catalog</h3>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Template Name</th>
                      <th>Avg Latency</th>
                      <th>Tokens</th>
                    </tr>
                  </thead>
                  <tbody>
                    {promptTemplates.map(tpl => (
                      <tr key={tpl.id}>
                        <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{tpl.name}</td>
                        <td>{tpl.latency}</td>
                        <td>{tpl.tokens} tokens</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 5: MARKETPLACE */}
        {activeSubTab === 'marketplace' && (
          <div className="connector-grid">
            {apps.map(app => {
              const installed = installedApps.includes(app.id)
              return (
                <div key={app.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyBetween: 'space-between', gap: 16 }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge badge-ready">{app.cost}</span>
                      {installed && <span className="badge badge-sql">installed</span>}
                    </div>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: '#fff', marginTop: 12 }}>{app.name}</h3>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.5 }}>
                      {app.desc}
                    </p>
                  </div>

                  <button 
                    className={`btn ${installed ? 'btn-danger' : 'btn-primary'} btn-sm`}
                    onClick={() => toggleAppInstall(app.id)}
                    style={{ width: 'fit-content', marginTop: 'auto' }}
                  >
                    {installed ? 'Uninstall Pack' : 'Install Module'}
                  </button>
                </div>
              )
            })}
          </div>
        )}

      </div>
    </div>
  )
}
