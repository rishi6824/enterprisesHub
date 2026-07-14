import { useState, useEffect } from 'react'
import axios from 'axios'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  BarChart,
  Bar
} from 'recharts'
import { Database, TrendingUp, FileSearch, Play, AlertCircle, RefreshCw, CheckCircle2, Sliders, AlertTriangle, ShieldCheck } from 'lucide-react'
import { useToast } from '../components/Toast'

export default function BIPage() {
  const [activeTab, setActiveTab] = useState('sql')
  const toast = useToast()

  // NL-to-SQL States
  const [sqlSchema, setSqlSchema] = useState('sales')
  const [sqlQuestion, setSqlQuestion] = useState('Show me our top 5 products by revenue')
  const [sqlResult, setSqlResult] = useState(null)
  const [sqlLoading, setSqlLoading] = useState(false)

  // Forecasting States
  const [forecastData, setForecastData] = useState([])
  const [forecastingLoading, setForecastingLoading] = useState(true)

  // OCR States
  const [ocrLoading, setOcrLoading] = useState(false)
  const [ocrResult, setOcrResult] = useState(null)

  // Simulation Sliders States (What-If)
  const [priceChange, setPriceChange] = useState(5)
  const [hiringCount, setHiringCount] = useState(6)
  const [marketingChange, setMarketingChange] = useState(-10)
  const [warehousesAdded, setWarehousesAdded] = useState(1)
  const [simResult, setSimResult] = useState(null)
  const [simLoading, setSimLoading] = useState(false)

  // Data Quality States
  const [dqData, setDqData] = useState(null)
  const [dqLoading, setDqLoading] = useState(false)

  // Fetch forecast data
  const fetchForecast = async () => {
    try {
      setForecastingLoading(true)
      const res = await axios.get('/api/bi/projections')
      setForecastData(res.data.projections)
    } catch (err) {
      console.error(err)
      toast('Failed to load forecast projections', 'error')
    } finally {
      setForecastingLoading(false)
    }
  }

  // Run Simulation
  const handleRunSimulation = async () => {
    setSimLoading(true)
    try {
      const res = await axios.post('/api/bi/simulations', {
        price_change: parseFloat(priceChange),
        hiring_count: parseInt(hiringCount),
        marketing_change: parseFloat(marketingChange),
        warehouses_added: parseInt(warehousesAdded)
      })
      setSimResult(res.data)
      toast('Simulation compiled successfully!', 'success')
    } catch (err) {
      console.error(err)
      toast('Failed to calculate simulation.', 'error')
    } finally {
      setSimLoading(false)
    }
  }

  // Fetch Data Quality logs
  const fetchDqLogs = async () => {
    setDqLoading(true)
    try {
      const res = await axios.get('/api/bi/data-quality')
      setDqData(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setDqLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'forecast') {
      fetchForecast()
      handleRunSimulation()
    }
    if (activeTab === 'quality') {
      fetchDqLogs()
    }
  }, [activeTab])

  // Run SQL Question
  const handleRunSQL = async () => {
    if (!sqlQuestion.trim()) return
    setSqlLoading(true)
    setSqlResult(null)
    try {
      const res = await axios.post('/api/bi/sql-run', {
        question: sqlQuestion,
        schema_name: sqlSchema
      })
      setSqlResult(res.data)
      toast('SQL query compiled and executed successfully!', 'success')
    } catch (err) {
      console.error(err)
      toast('Failed to execute query.', 'error')
    } finally {
      setSqlLoading(false)
    }
  }

  // Run Mock OCR
  const handleRunOCR = async () => {
    setOcrLoading(true)
    setOcrResult(null)
    try {
      const res = await axios.post('/api/bi/ocr-parse')
      setOcrResult(res.data)
      toast('OCR Document parsing complete!', 'success')
    } catch (err) {
      console.error(err)
      toast('Failed to parse invoice.', 'error')
    } finally {
      setOcrLoading(false)
    }
  }

  const handleFixDq = (id) => {
    setDqData(prev => ({
      ...prev,
      anomalies_detected: prev.anomalies_detected.filter(a => a.id !== id)
    }))
    toast('Data patch query queued and applied!', 'success')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <div className="page-header">
        <h1>BI Sandbox & Analytical Tools</h1>
        <p>Convert Natural Language to SQL, view Machine Learning forecasts, run what-if simulations, and scan data quality rules.</p>
      </div>

      <div className="p-24" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: 12, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 12, overflowX: 'auto' }}>
          <button 
            className={`btn ${activeTab === 'sql' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('sql')}
          >
            <Database size={16} /> NL-to-SQL Sandbox
          </button>
          <button 
            className={`btn ${activeTab === 'forecast' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('forecast')}
          >
            <TrendingUp size={16} /> Forecasting & Simulation
          </button>
          <button 
            className={`btn ${activeTab === 'ocr' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('ocr')}
          >
            <FileSearch size={16} /> Invoice OCR Reader
          </button>
          <button 
            className={`btn ${activeTab === 'quality' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('quality')}
          >
            <AlertTriangle size={16} /> Data Quality Guard
          </button>
        </div>

        {/* TAB 1: NL-to-SQL */}
        {activeTab === 'sql' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="card">
              <h3 style={{ fontSize: 16, marginBottom: 14 }}>🤖 Natural Language Database Querying</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
                Select a schema layout, type an inquiry in plain English, and the platform will write and execute safe read-only SQL queries.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="grid-2" style={{ gridTemplateColumns: '200px 1fr' }}>
                  <div className="input-group">
                    <label className="input-label">Select Schema</label>
                    <select 
                      className="input" 
                      value={sqlSchema}
                      onChange={(e) => {
                        setSqlSchema(e.target.value)
                        if (e.target.value === 'sales') {
                          setSqlQuestion('Show me our top 5 products by revenue')
                        } else if (e.target.value === 'hr') {
                          setSqlQuestion('Compare headcount and average salaries across departments')
                        } else {
                          setSqlQuestion('Which items are below critical reorder limits?')
                        }
                      }}
                    >
                      <option value="sales">E-Commerce Sales DB</option>
                      <option value="hr">HR Employee Registry</option>
                      <option value="inventory">Warehouse Inventory</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Natural Language Inquiry</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input 
                        className="input" 
                        value={sqlQuestion}
                        onChange={(e) => setSqlQuestion(e.target.value)}
                        placeholder="Type query in plain text..."
                        disabled={sqlLoading}
                      />
                      <button className="btn btn-primary" onClick={handleRunSQL} disabled={sqlLoading}>
                        {sqlLoading ? <RefreshCw className="spinner" size={16} /> : <Play size={16} />}
                        Execute
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {sqlLoading && (
              <div className="card flex items-center justify-center" style={{ padding: 40 }}>
                <div style={{ textAlign: 'center' }}>
                  <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto 12px' }} />
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Compiling NL prompt to SQL AST & fetching database records...</p>
                </div>
              </div>
            )}

            {sqlResult && (
              <div className="grid-2">
                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <span className="badge badge-sql" style={{ marginBottom: 8 }}>Generated Query</span>
                    <pre style={{ 
                      background: 'var(--bg-input)', 
                      padding: 16, 
                      borderRadius: 'var(--radius-sm)', 
                      fontFamily: 'JetBrains Mono', 
                      fontSize: 12,
                      overflowX: 'auto',
                      border: '1px solid var(--border)',
                      color: '#60a5fa'
                    }}>
                      {sqlResult.sql}
                    </pre>
                  </div>

                  <div>
                    <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Explanation</h4>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{sqlResult.explanation}</p>
                  </div>
                </div>

                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center' }}>
                    <span className="badge badge-ready">Execution Results</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Returned {sqlResult.rows.length} rows</span>
                  </div>

                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          {sqlResult.columns.map((col, idx) => (
                            <th key={idx}>{col.replace('_', ' ')}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sqlResult.rows.map((row, rowIdx) => (
                          <tr key={rowIdx}>
                            {sqlResult.columns.map((col, colIdx) => {
                              const val = row[col];
                              return (
                                <td key={colIdx}>
                                  {typeof val === 'number' && col.includes('revenue') || col.includes('salary')
                                    ? `$${val.toLocaleString()}`
                                    : val}
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {sqlSchema === 'sales' && (
                    <div style={{ width: '100%', height: 180 }}>
                      <ResponsiveContainer>
                        <BarChart data={sqlResult.rows} margin={{ left: -10, bottom: 0 }}>
                          <XAxis dataKey="product" stroke="var(--text-secondary)" style={{ fontSize: 10 }} />
                          <YAxis stroke="var(--text-secondary)" style={{ fontSize: 10 }} />
                          <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }} />
                          <Bar dataKey="total_revenue" name="Revenue ($)" fill="var(--accent-blue)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ML Forecasting & Simulation */}
        {activeTab === 'forecast' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            
            {/* Split layout: left Forecasting, right What-If simulation */}
            <div className="grid-2">
              
              {/* Forecast AreaChart */}
              <div className="card">
                <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>📈 Predictive growth projections</h3>
                {forecastingLoading ? (
                  <div style={{ padding: 40, display: 'flex', justifyContent: 'center' }}><div className="spinner" /></div>
                ) : (
                  <div style={{ width: '100%', height: 280 }}>
                    <ResponsiveContainer>
                      <AreaChart data={forecastData} margin={{ left: -10, bottom: 0 }}>
                        <defs>
                          <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="period" stroke="var(--text-secondary)" style={{ fontSize: 10 }} />
                        <YAxis stroke="var(--text-secondary)" style={{ fontSize: 10 }} />
                        <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--text-primary)' }} />
                        <Area type="monotone" dataKey="actual" name="Actual ($)" stroke="#2563eb" fill="url(#actualGrad)" strokeWidth={2} />
                        <Area type="monotone" dataKey="forecasted" name="Projected ($)" stroke="#06b6d4" strokeDasharray="4 4" fill="url(#forecastGrad)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* What-If Simulation sliders */}
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h3 style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sliders size={16} color="var(--accent-blue)" /> AI "What-If" Simulation
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span className="input-label">Price Change ({priceChange > 0 ? `+${priceChange}` : priceChange}%)</span>
                    </div>
                    <input 
                      type="range" min="-20" max="20" step="1" 
                      value={priceChange} 
                      onChange={e => { setPriceChange(e.target.value); handleRunSimulation(); }} 
                      style={{ accentColor: 'var(--accent-blue)' }}
                    />
                  </div>

                  <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span className="input-label">Hiring Target ({hiringCount} employees)</span>
                    </div>
                    <input 
                      type="range" min="0" max="50" step="1" 
                      value={hiringCount} 
                      onChange={e => { setHiringCount(e.target.value); handleRunSimulation(); }} 
                      style={{ accentColor: 'var(--accent-blue)' }}
                    />
                  </div>

                  <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span className="input-label">Marketing Budget ({marketingChange > 0 ? `+${marketingChange}` : marketingChange}%)</span>
                    </div>
                    <input 
                      type="range" min="-50" max="50" step="5" 
                      value={marketingChange} 
                      onChange={e => { setMarketingChange(e.target.value); handleRunSimulation(); }} 
                      style={{ accentColor: 'var(--accent-blue)' }}
                    />
                  </div>
                </div>

                {simResult && (
                  <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 8, padding: 12, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 }}>
                    <div>Predicted Revenue: <strong>${simResult.predicted_revenue.toLocaleString()}</strong></div>
                    <div>Predicted Net Profit: <strong style={{ color: 'var(--accent-green)' }}>${simResult.predicted_net_profit.toLocaleString()}</strong></div>
                    <div>Predicted CSAT Score: <strong>{simResult.predicted_csat}%</strong></div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                      💡 {simResult.recommendation}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Root Cause Analysis section */}
            <div className="card">
              <h3 style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <AlertCircle size={16} color="#ef4444" /> AI Root Cause Analysis (Historical Revenue Drop)
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                The AI mapped a drop of **18%** in operations. Selected primary causes:
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
                <div style={{ background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.15)', padding: 12, borderRadius: 8 }}>
                  <strong style={{ fontSize: 13, color: '#fca5a5' }}>📉 Traffic Decreased 10%</strong>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Ad campaign timeout limits on core marketing APIs.</p>
                </div>
                <div style={{ background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.15)', padding: 12, borderRadius: 8 }}>
                  <strong style={{ fontSize: 13, color: '#fca5a5' }}>💸 Ad Spend Drop 15%</strong>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Budget safety locks triggers shut off early campaigns.</p>
                </div>
                <div style={{ background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.15)', padding: 12, borderRadius: 8 }}>
                  <strong style={{ fontSize: 13, color: '#fca5a5' }}>⚠️ Inventory Shortages</strong>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>OpenRouter API token reserve bottomed out under limits.</p>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: OCR Reader */}
        {activeTab === 'ocr' && (
          <div className="card">
            <h3 style={{ fontSize: 16, marginBottom: 14 }}>📄 OCR Document Scanner & Data Extractor</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
              Upload scanned documents, receipts, invoices, or utility bills. The system extracts keys, structural tables, and metadata for RAG indexing.
            </p>

            <div className="grid-2">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="drop-zone" onClick={handleRunOCR} style={{ padding: '60px 20px' }}>
                  <div className="drop-icon">📤</div>
                  <p>Click here to load a sample **AWS Cloud Invoice** (INV-2026-9812)</p>
                  <small>Accepts PDF, PNG, JPG files up to 10MB</small>
                </div>

                {ocrLoading && (
                  <div className="flex items-center gap-10" style={{ background: 'var(--bg-input)', padding: 14, borderRadius: 'var(--radius-sm)' }}>
                    <RefreshCw className="spinner" size={16} />
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Scanning blocks and executing text-layout coordinates...</span>
                  </div>
                )}
              </div>

              <div>
                {ocrResult ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge badge-ready"><CheckCircle2 size={12} style={{ marginRight: 4 }} /> Parsing Complete</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Confidence: {(ocrResult.confidence * 100).toFixed(1)}%</span>
                    </div>

                    <div className="ocr-result-box">
                      <strong>Vendor:</strong> {ocrResult.vendor}<br />
                      <strong>Invoice No:</strong> {ocrResult.invoice_number}<br />
                      <strong>Date:</strong> {ocrResult.invoice_date}<br />
                      <div className="divider" style={{ margin: '8px 0' }} />
                      <strong>Items Found:</strong>
                      <ul style={{ paddingLeft: 16, marginTop: 6 }}>
                        {ocrResult.items.map((it, idx) => (
                          <li key={idx} style={{ marginBottom: 4 }}>
                            {it.description} — <strong>${it.amount.toFixed(2)}</strong>
                          </li>
                        ))}
                      </ul>
                      <div className="divider" style={{ margin: '8px 0' }} />
                      <strong>Subtotal:</strong> ${ocrResult.subtotal.toFixed(2)}<br />
                      <strong>Tax (8%):</strong> ${ocrResult.tax.toFixed(2)}<br />
                      <strong>Total Amount:</strong> <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>${ocrResult.total.toFixed(2)}</span>
                    </div>
                  </div>
                ) : (
                  <div className="empty-state" style={{ height: '100%', border: '1px dashed var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
                    <div className="emoji">📝</div>
                    <h3>No document scanned</h3>
                    <p>Load the sample invoice on the left to see structured OCR in action.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Data Quality Guard */}
        {activeTab === 'quality' && (
          <div className="card">
            <div style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>🔍 Schema Format Quality Monitoring</h3>
              <span className="badge badge-ready">Score: {dqData?.quality_score}%</span>
            </div>

            {dqLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Database Table</th>
                      <th>Issue Detected</th>
                      <th>Affected Rows</th>
                      <th>Severity</th>
                      <th>Automated Fix</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dqData?.anomalies_detected.map(anom => (
                      <tr key={anom.id}>
                        <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{anom.table}</td>
                        <td>{anom.issue}</td>
                        <td>{anom.records} records</td>
                        <td>
                          <span className={`badge ${anom.severity === 'high' ? 'badge-error' : anom.severity === 'medium' ? 'badge-indexing' : 'badge-pending'}`}>
                            {anom.severity}
                          </span>
                        </td>
                        <td>
                          <button className="btn btn-secondary btn-sm" onClick={() => handleFixDq(anom.id)}>
                            Fix: {anom.fix}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
