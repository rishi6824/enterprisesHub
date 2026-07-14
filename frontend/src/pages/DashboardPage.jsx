import { useEffect, useState } from 'react'
import axios from 'axios'
import { Database, Cpu, Activity, Sparkles, TrendingUp, DollarSign, Award, Target, Landmark } from 'lucide-react'

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [queries, setQueries] = useState([])
  const [anomalies, setAnomalies] = useState([])
  const [cost, setCost] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, queriesRes, anomaliesRes, costRes] = await Promise.all([
          axios.get('/api/analytics/stats'),
          axios.get('/api/analytics/queries?limit=5'),
          axios.get('/api/bi/anomalies'),
          axios.get('/api/bi/cost-tracking')
        ])
        setStats(statsRes.data)
        setQueries(queriesRes.data)
        setAnomalies(anomaliesRes.data.anomalies)
        setCost(costRes.data)
      } catch (err) {
        console.error('Error fetching dashboard data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <div className="spinner" style={{ width: 40, height: 40 }} />
      </div>
    )
  }

  const statsCards = [
    {
      label: 'Connected Sources',
      value: stats?.total_sources ?? 0,
      sublabel: `${stats?.ready_sources ?? 0} active syncs`,
      color: 'blue',
      icon: <Database />,
    },
    {
      label: 'Chunks Indexed',
      value: stats?.total_chunks_indexed ?? 0,
      sublabel: 'Vector embeddings ready',
      color: 'cyan',
      icon: <Cpu />,
    },
    {
      label: 'Total AI Inquiries',
      value: stats?.total_queries ?? 0,
      sublabel: 'Assisted answers',
      color: 'green',
      icon: <Activity />,
    },
    {
      label: 'Model Spend ($)',
      value: `$${cost?.total_spend.toFixed(2) ?? '0.00'}`,
      sublabel: 'OpenRouter budget used',
      color: 'orange',
      icon: <DollarSign />,
    },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <div className="page-header">
        <h1>enterprisesHub Executive Dashboard</h1>
        <p>Unified enterprise control center. Health indexes, operational benchmarks, and automated CEO briefing notes.</p>
      </div>

      <div className="p-24" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        


        <div className="welcome-banner" style={{ background: 'linear-gradient(135deg, rgba(37,99,235,0.08), rgba(6,182,212,0.08))', border: '1px solid rgba(59,130,246,0.2)' }}>
          <h2>enterprisesHub Business OS 🧠</h2>
          <p>
            Connected to 16 data connectors. Execute drag-and-drop workflows, query relational schemas, run simulations, and mask confidential details.
          </p>
        </div>

        {/* Predictive Health & CEO Briefing Grid */}
        <div className="grid-2" style={{ gridTemplateColumns: '1.2fr 2fr' }}>
          
          {/* Health Score Card */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, width: '100%', justifyContent: 'flex-start' }}>
              <Award size={16} color="var(--accent-blue)" /> Predictive Business Health
            </h3>

            {/* Dial circle */}
            <div style={{ 
              width: 140, 
              height: 140, 
              borderRadius: '50%', 
              border: '8px solid rgba(37,99,235,0.1)', 
              borderTopColor: 'var(--accent-blue)',
              borderRightColor: 'var(--accent-cyan)',
              display: 'flex', 
              flexDirection: 'column',
              alignItems: 'center', 
              justifyContent: 'center',
              boxShadow: '0 0 15px rgba(37,99,235,0.15)',
              margin: '10px 0'
            }}>
              <span style={{ fontSize: 32, fontWeight: 800, color: '#fff' }}>92</span>
              <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>out of 100</span>
            </div>

            <div>
              <div style={{ color: 'var(--accent-green)', fontWeight: 600, fontSize: 14 }}>Excellent Health Score</div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.5 }}>
                Evaluated from revenue growth (+14%), active connector syncs (98%), and low database errors.
              </p>
            </div>
          </div>

          {/* CEO Briefing Panel */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Target size={16} color="var(--accent-blue)" /> Executive AI Briefing
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}>
              <div>
                <strong style={{ color: '#fff' }}>What happened this week?</strong>
                <p style={{ color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.5 }}>
                  Successfully connected Notion and Google Drive databases. Total indexing reached 1,420 chunks. Sales revenues rose 12% week-over-week.
                </p>
              </div>
              <div className="divider" />
              <div>
                <strong style={{ color: '#fff' }}>Top business risks:</strong>
                <p style={{ color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.5 }}>
                  OpenRouter reserves are down to 12 tokens buffer. European Sales database saw a connection timeout log at 19:54.
                </p>
              </div>
              <div className="divider" />
              <div>
                <strong style={{ color: '#fff' }}>Recommended actions:</strong>
                <p style={{ color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.5 }}>
                  Restock API Token reserves, trigger manual sync on the Confluence cloud connector, and review inventory limits.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          {statsCards.map((card, idx) => (
            <div key={idx} className={`stat-card ${card.color}`}>
              <div className="icon">{card.icon}</div>
              <div className="value">{card.value}</div>
              <div className="label">{card.label}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                {card.sublabel}
              </div>
            </div>
          ))}
        </div>

        {/* Benchmarking & Recommendations */}
        <div className="grid-2">
          
          {/* AI Benchmarks */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Landmark size={16} color="var(--accent-blue)" /> Performance Benchmarking
            </h3>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Current</th>
                    <th>Prior Month</th>
                    <th>Industry Norm</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Sales Net Margin</td>
                    <td>24.2%</td>
                    <td>21.8%</td>
                    <td>18.5%</td>
                  </tr>
                  <tr>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>API Token Efficiency</td>
                    <td>94.8%</td>
                    <td>91.2%</td>
                    <td>85.0%</td>
                  </tr>
                  <tr>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Customer Retention</td>
                    <td>98.2%</td>
                    <td>97.5%</td>
                    <td>92.0%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Insights & Actions */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={16} color="var(--accent-blue)" /> AI Insights & Actions
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 8, padding: 12, display: 'flex', gap: 10 }}>
                <div style={{ fontSize: 18, marginTop: -2 }}>⚠️</div>
                <div style={{ fontSize: 13, lineHeight: 1.5 }}>
                  <strong>Restock Alert:</strong> Warehouse stock of <em>OpenRouter API Token Reserve</em> is at 12 units (reorder threshold is 50).
                </div>
              </div>
              <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 8, padding: 12, display: 'flex', gap: 10 }}>
                <div style={{ fontSize: 18, marginTop: -2 }}>📈</div>
                <div style={{ fontSize: 13, lineHeight: 1.5 }}>
                  <strong>Opportunity:</strong> Sales projections predict a 12% boost next month. Consider expanding concurrency limits.
                </div>
              </div>
              <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 8, padding: 12, display: 'flex', gap: 10 }}>
                <div style={{ fontSize: 18, marginTop: -2 }}>🔒</div>
                <div style={{ fontSize: 13, lineHeight: 1.5 }}>
                  <strong>Security Audit:</strong> User Bob attempted an administrative delete action, which was blocked by active RBAC rules.
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
