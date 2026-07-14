import { useEffect, useState, useRef } from 'react'
import axios from 'axios'
import UrlInput from '../components/UrlInput'
import FileUploader from '../components/FileUploader'
import SourceCard from '../components/SourceCard'
import { Database, Plus, RefreshCw, X, Shield, Clock, FileText, CheckCircle2 } from 'lucide-react'
import { useToast } from '../components/Toast'

export default function SourcesPage() {
  const [sources, setSources] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('files') // files, saas, database
  const pollIntervalRef = useRef(null)
  const toast = useToast()

  // Modal connector config states
  const [showConfigModal, setShowConfigModal] = useState(false)
  const [selectedConnector, setSelectedConnector] = useState(null)
  const [connectorInputs, setConnectorInputs] = useState({
    url: '',
    token: '',
    dbHost: '',
    dbUser: '',
    dbPass: '',
    dbName: '',
    syncSchedule: 'daily'
  })

  // Sync Log history mockup
  const syncLogs = [
    { source: 'Notion Workspace (KB)', date: 'Today, 21:15', status: 'Completed', size: '24 articles' },
    { source: 'Salesforce Opportunity DB', date: 'Today, 20:00', status: 'Completed', size: '1,200 records' },
    { source: 'Confluence Cloud (IT Support)', date: 'Today, 18:30', status: 'Failed', size: 'API Auth Timeout' }
  ]

  const saasConnectors = [
    { id: 'notion', name: 'Notion Workspace', icon: '📓', desc: 'Sync knowledge pages, tables & meeting notes.' },
    { id: 'confluence', name: 'Confluence Cloud', icon: '🟦', desc: 'Ingest team wikis and operations manuals.' },
    { id: 'github', name: 'GitHub Codebase', icon: '🐱', desc: 'Scan code files, issues, and README docs.' },
    { id: 'jira', name: 'Jira Software', icon: '📈', desc: 'Ingest project tasks and sprint logs.' },
    { id: 'slack', name: 'Slack Channels', icon: '💬', desc: 'Index historical threads and conversations.' },
    { id: 'google_drive', name: 'Google Drive', icon: '📁', desc: 'Bulk index docx, presentation, and text files.' },
    { id: 'sharepoint', name: 'SharePoint', icon: '🌐', desc: 'Ingest intranet documents and files.' },
    { id: 'onedrive', name: 'OneDrive', icon: '☁️', desc: 'Sync files and folders from corporate clouds.' }
  ]

  const dbConnectors = [
    { id: 'sql_postgres', name: 'PostgreSQL Database', icon: '🛢️', desc: 'Perform NL-to-SQL analytics on relational tables.' },
    { id: 'sql_mysql', name: 'MySQL Database', icon: '🐬', desc: 'Ingest relational database records.' },
    { id: 'power_bi', name: 'Power BI Reports', icon: '📊', desc: 'Extract data schema points and reports.' }
  ]

  const [activeConnectors, setActiveConnectors] = useState(['notion', 'google_drive'])

  const fetchSources = async () => {
    try {
      const res = await axios.get('/api/sources')
      setSources(res.data)
    } catch (err) {
      console.error('Failed to fetch sources:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSources()
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)
    }
  }, [])

  // Poll while there are any sources in pending or indexing states
  useEffect(() => {
    const activeIndexing = sources.some(s => s.status === 'pending' || s.status === 'indexing')
    if (activeIndexing) {
      if (!pollIntervalRef.current) {
        pollIntervalRef.current = setInterval(fetchSources, 4000)
      }
    } else {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current)
        pollIntervalRef.current = null
      }
    }
  }, [sources])

  const handleDeleted = (deletedId) => {
    setSources(prev => prev.filter(s => s.id !== deletedId))
  }

  const handleOpenConfig = (conn) => {
    setSelectedConnector(conn)
    setConnectorInputs({
      url: conn.id.includes('sql') ? 'localhost:5432' : `https://api.${conn.id}.com/v1`,
      token: '',
      dbHost: 'localhost',
      dbUser: 'root',
      dbPass: '',
      dbName: 'enterprise_db',
      syncSchedule: 'daily'
    })
    setShowConfigModal(true)
  }

  const handleSaveConnection = () => {
    if (!activeConnectors.includes(selectedConnector.id)) {
      setActiveConnectors(prev => [...prev, selectedConnector.id])
    }
    setShowConfigModal(false)
    toast(`${selectedConnector.name} connector configured and sync scheduled!`, 'success')
  }

  const handleToggleActive = (id) => {
    if (activeConnectors.includes(id)) {
      setActiveConnectors(prev => prev.filter(connId => connId !== id))
      toast('Connector deactivated.', 'info')
    } else {
      toast('Please configure credentials first.', 'error')
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <div className="page-header">
        <h1>Data Connectors Workspace</h1>
        <p>Integrate structured spreadsheets, local PDFs, or cloud services like Notion and PostgreSQL to expand the AI's memory.</p>
      </div>

      <div className="p-24" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: 12, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 12 }}>
          <button 
            className={`btn ${activeTab === 'files' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('files')}
          >
            📂 Local Upload & Crawler
          </button>
          <button 
            className={`btn ${activeTab === 'saas' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('saas')}
          >
            ☁️ SaaS & Productivity Connectors
          </button>
          <button 
            className={`btn ${activeTab === 'database' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('database')}
          >
            🛢️ Databases & Reporting APIs
          </button>
        </div>

        {/* TAB 1: Local Upload & Web Crawler */}
        {activeTab === 'files' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="grid-2">
              <div className="card">
                <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>🌐 Ingest Website Link</h3>
                <UrlInput onIndexed={fetchSources} />
              </div>
              <div className="card">
                <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>📄 Upload Local Document</h3>
                <FileUploader onIndexed={fetchSources} />
              </div>
            </div>

            <div className="divider" style={{ margin: '12px 0' }} />

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>Active Ingested Files & URLs</h3>
                <button className="btn btn-secondary btn-sm" onClick={fetchSources}>
                  ⟳ Refresh
                </button>
              </div>

              {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
                  <div className="spinner" />
                </div>
              ) : sources.length === 0 ? (
                <div className="card">
                  <div className="empty-state">
                    <div className="emoji">📂</div>
                    <h3>No custom files connected</h3>
                    <p>Load website documentation or drop local PDF/Excel spreadsheets above.</p>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
                  {sources.map(source => (
                    <SourceCard key={source.id} source={source} onDeleted={handleDeleted} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2 & 3: Cloud SaaS / Database Connectors */}
        {(activeTab === 'saas' || activeTab === 'database') && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="connector-grid">
              {(activeTab === 'saas' ? saasConnectors : dbConnectors).map(conn => {
                const isActive = activeConnectors.includes(conn.id)
                return (
                  <div 
                    key={conn.id} 
                    className={`connector-card ${isActive ? 'active' : ''}`}
                    onClick={() => handleOpenConfig(conn)}
                  >
                    <div className="icon-wrapper">{conn.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 14, fontWeight: 600 }}>{conn.name}</span>
                        {isActive && <CheckCircle2 size={14} color="var(--accent-green)" />}
                      </div>
                      <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>{conn.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="divider" style={{ margin: '12px 0' }} />

            {/* Sync History Logs list */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: 15, fontWeight: 600 }}>🔄 Live Sync Audit History</h3>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Background synchronization checks</span>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Connector</th>
                      <th>Last Run Time</th>
                      <th>Output Size</th>
                      <th>Sync Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {syncLogs.map((log, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{log.source}</td>
                        <td>{log.date}</td>
                        <td>{log.size}</td>
                        <td>
                          <span className={`badge ${log.status === 'Completed' ? 'badge-ready' : 'badge-error'}`}>
                            {log.status.toLowerCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Modal configuration drawer */}
      {showConfigModal && selectedConnector && (
        <div className="modal-backdrop">
          <div className="modal-container">
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>Configure {selectedConnector.name}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowConfigModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <div className="modal-body">
              {selectedConnector.id.includes('sql') ? (
                <>
                  <div className="input-group">
                    <label className="input-label">DB Host Connection</label>
                    <input 
                      className="input" 
                      value={connectorInputs.dbHost}
                      onChange={(e) => setConnectorInputs({...connectorInputs, dbHost: e.target.value})}
                    />
                  </div>
                  <div className="grid-2">
                    <div className="input-group">
                      <label className="input-label">User</label>
                      <input 
                        className="input" 
                        value={connectorInputs.dbUser}
                        onChange={(e) => setConnectorInputs({...connectorInputs, dbUser: e.target.value})}
                      />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Password</label>
                      <input 
                        className="input" 
                        type="password"
                        placeholder="••••••••"
                        value={connectorInputs.dbPass}
                        onChange={(e) => setConnectorInputs({...connectorInputs, dbPass: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Database Name</label>
                    <input 
                      className="input" 
                      value={connectorInputs.dbName}
                      onChange={(e) => setConnectorInputs({...connectorInputs, dbName: e.target.value})}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="input-group">
                    <label className="input-label">Service API Endpoint</label>
                    <input 
                      className="input" 
                      value={connectorInputs.url}
                      onChange={(e) => setConnectorInputs({...connectorInputs, url: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Secret OAuth Integration Token</label>
                    <input 
                      className="input" 
                      type="password" 
                      placeholder="sk_live_..."
                      value={connectorInputs.token}
                      onChange={(e) => setConnectorInputs({...connectorInputs, token: e.target.value})}
                    />
                  </div>
                </>
              )}

              <div className="input-group">
                <label className="input-label">Live Sync Interval Schedule</label>
                <select 
                  className="input" 
                  value={connectorInputs.syncSchedule}
                  onChange={(e) => setConnectorInputs({...connectorInputs, syncSchedule: e.target.value})}
                >
                  <option value="manual">Manual Trigger Sync Only</option>
                  <option value="hourly">Hourly Auto Sync (Incremental)</option>
                  <option value="daily">Daily Auto Sync (Complete scan)</option>
                  <option value="weekly">Weekly Auto Ingestion</option>
                </select>
              </div>
            </div>

            <div className="modal-footer">
              {activeConnectors.includes(selectedConnector.id) && (
                <button 
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    setActiveConnectors(prev => prev.filter(id => id !== selectedConnector.id))
                    setShowConfigModal(false)
                    toast('Connector deactivated.', 'info')
                  }}
                  style={{ marginRight: 'auto' }}
                >
                  Disconnect Connector
                </button>
              )}
              <button className="btn btn-secondary btn-sm" onClick={() => setShowConfigModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary btn-sm" onClick={handleSaveConnection}>
                Save & Synchronize
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
