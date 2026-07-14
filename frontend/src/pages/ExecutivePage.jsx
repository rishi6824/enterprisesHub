import { useState, useEffect } from 'react'
import axios from 'axios'
import { Award, Target, Landmark, Sparkles, TrendingUp, Compass, ArrowRight, HelpCircle, Activity, Briefcase } from 'lucide-react'
import { useToast } from '../components/Toast'

export default function ExecutivePage() {
  const toast = useToast()
  const [loading, setLoading] = useState(true)
  const [cost, setCost] = useState(null)
  const [anomalies, setAnomalies] = useState([])
  const [decisions, setDecisions] = useState([
    {
      city: 'Austin, TX',
      score: 95,
      factors: { demand: 'High', competition: 'Medium', logistics: 'Excellent', profitability: '9.2%' },
      recommendation: 'Top pick: High density of tech workspaces ensures organic growth.'
    },
    {
      city: 'Seattle, WA',
      score: 88,
      factors: { demand: 'High', competition: 'High', logistics: 'Good', profitability: '8.4%' },
      recommendation: 'Viable: Higher local taxation rates slice net margin returns by 1.2%.'
    },
    {
      city: 'Miami, FL',
      score: 74,
      factors: { demand: 'Medium', competition: 'Low', logistics: 'Fair', profitability: '7.8%' },
      recommendation: 'Secondary: Lower logistical proximity increases initial deployment delays.'
    }
  ])
  
  // Interactive Decision Helper
  const [selectedDecision, setSelectedDecision] = useState(null)
  
  useEffect(() => {
    async function loadData() {
      try {
        const [anomaliesRes, costRes] = await Promise.all([
          axios.get('/api/bi/anomalies'),
          axios.get('/api/bi/cost-tracking')
        ])
        setAnomalies(anomaliesRes.data.anomalies)
        setCost(costRes.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleEvaluateDecision = (idx) => {
    setSelectedDecision(decisions[idx])
    toast(`Decision model generated for ${decisions[idx].city}.`, 'success')
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <div className="spinner" style={{ width: 40, height: 40 }} />
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <div className="page-header">
        <h1>CEO Command & Executive Room</h1>
        <p>Strategic decision support dashboards, health scores, performance benchmarks, and real-time operations overview.</p>
      </div>

      <div className="p-24" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        


        {/* CEO Briefing & Health circular score */}
        <div className="grid-2" style={{ gridTemplateColumns: '1fr 2fr' }}>
          
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, width: '100%', justifyContent: 'flex-start' }}>
              <Award size={16} color="var(--accent-cyan)" /> Predictive Business Health
            </h3>

            {/* Circular Gauge */}
            <div style={{ 
              width: 150, 
              height: 150, 
              borderRadius: '50%', 
              border: '8px solid rgba(6,182,212,0.1)', 
              borderTopColor: 'var(--accent-cyan)',
              borderRightColor: 'var(--accent-purple)',
              display: 'flex', 
              flexDirection: 'column',
              alignItems: 'center', 
              justifyContent: 'center',
              boxShadow: 'var(--shadow-cyan-glow)',
              margin: '10px 0'
            }}>
              <span style={{ fontSize: 36, fontWeight: 800, color: '#fff' }}>92</span>
              <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>out of 100</span>
            </div>

            <div>
              <div style={{ color: 'var(--accent-green)', fontWeight: 600, fontSize: 14 }}>Excellent Health Rating</div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.5 }}>
                Evaluated from revenue growth (+14%), active connector syncs (98%), and low database errors.
              </p>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Target size={16} color="var(--accent-blue)" /> Executive AI Briefing Notes
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 13 }}>
              <div>
                <strong style={{ color: '#fff' }}>What happened this week?</strong>
                <p style={{ color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.6 }}>
                  Successfully connected Notion and Google Drive databases. Total indexing reached 1,420 chunks. Sales revenues rose 12% week-over-week.
                </p>
              </div>
              <div className="divider" />
              <div>
                <strong style={{ color: '#fff' }}>Top business risks:</strong>
                <p style={{ color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.6 }}>
                  OpenRouter reserves are down to 12 tokens buffer. European Sales database saw a connection timeout log at 19:54.
                </p>
              </div>
              <div className="divider" />
              <div>
                <strong style={{ color: '#fff' }}>Recommended actions:</strong>
                <p style={{ color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.6 }}>
                  Restock API Token reserves, trigger manual sync on the Confluence cloud connector, and review inventory limits.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Decision Support (Feature 30) */}
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Compass size={16} color="var(--accent-cyan)" /> AI Decision Support: Next Office Location Selector
          </h3>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
            Where should we open our next corporate workspace? The AI evaluates competition, local demands, and margins.
          </p>

          <div className="grid-3" style={{ gap: 16 }}>
            {decisions.map((dec, idx) => (
              <div 
                key={idx} 
                className="card" 
                onClick={() => handleEvaluateDecision(idx)}
                style={{ 
                  cursor: 'pointer', 
                  border: selectedDecision?.city === dec.city ? '1px solid var(--accent-cyan)' : '1px solid var(--border-subtle)',
                  background: selectedDecision?.city === dec.city ? 'rgba(6,182,212,0.04)' : 'var(--bg-card)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 14, color: '#fff' }}>{dec.city}</strong>
                  <span className="badge badge-ready">Score: {dec.score}</span>
                </div>
                
                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
                  <div>Demand: <strong style={{ color: 'var(--text-primary)' }}>{dec.factors.demand}</strong></div>
                  <div>Logistics: <strong style={{ color: 'var(--text-primary)' }}>{dec.factors.logistics}</strong></div>
                  <div>Profitability: <strong style={{ color: 'var(--accent-green)' }}>{dec.factors.profitability}</strong></div>
                </div>
              </div>
            ))}
          </div>

          {selectedDecision && (
            <div style={{ background: 'var(--bg-input)', border: '1px solid rgba(6,182,212,0.2)', padding: 16, borderRadius: 12, marginTop: 16 }}>
              <strong style={{ fontSize: 13, color: 'var(--accent-cyan)' }}>🧠 AI Evaluation for {selectedDecision.city}:</strong>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.5 }}>
                {selectedDecision.recommendation}
              </p>
            </div>
          )}
        </div>

        {/* Benchmarking & Performance Indicators */}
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
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Sales Net Margin</td>
                    <td>24.2%</td>
                    <td>21.8%</td>
                    <td>18.5%</td>
                  </tr>
                  <tr>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>API Token Efficiency</td>
                    <td>94.8%</td>
                    <td>91.2%</td>
                    <td>85.0%</td>
                  </tr>
                  <tr>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Customer Retention</td>
                    <td>98.2%</td>
                    <td>97.5%</td>
                    <td>92.0%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* AI KPI Monitoring */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={16} color="var(--accent-purple)" /> AI Insights & Actions
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: 12, display: 'flex', gap: 10 }}>
                <div style={{ fontSize: 18, marginTop: -2 }}>⚠️</div>
                <div style={{ fontSize: 13, lineHeight: 1.5 }}>
                  <strong>Restock Alert:</strong> Warehouse stock of <em>OpenRouter API Token Reserve</em> is at 12 units (reorder threshold is 50).
                </div>
              </div>
              <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: 12, display: 'flex', gap: 10 }}>
                <div style={{ fontSize: 18, marginTop: -2 }}>📈</div>
                <div style={{ fontSize: 13, lineHeight: 1.5 }}>
                  <strong>Opportunity:</strong> Sales projections predict a 12% boost next month. Consider expanding concurrency limits.
                </div>
              </div>
              <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: 12, display: 'flex', gap: 10 }}>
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
