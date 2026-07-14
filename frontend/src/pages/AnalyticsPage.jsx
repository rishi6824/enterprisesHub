import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { BarChart3, Clock, Database, HelpCircle } from 'lucide-react'

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null)
  const [queries, setQueries] = useState([])
  const [breakdown, setBreakdown] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, queriesRes, breakdownRes] = await Promise.all([
          axios.get('/api/analytics/stats'),
          axios.get('/api/analytics/queries?limit=20'),
          axios.get('/api/analytics/sources-breakdown')
        ])

        setStats(statsRes.data)

        // Recharts wants chronological order for line/area charts
        const chronQueries = [...queriesRes.data].reverse()
        setQueries(chronQueries)

        // Convert breakdown object to array of objects for Recharts
        const bData = Object.entries(breakdownRes.data.breakdown || {}).map(([key, val]) => ({
          name: key.toUpperCase(),
          value: val
        }))
        setBreakdown(bData)
      } catch (err) {
        console.error('Failed to fetch analytics:', err)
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

  // Predefined colors for charts matching the design theme
  const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444']

  const chartTheme = {
    textColor: 'var(--text-secondary)',
    gridColor: 'var(--border-subtle)',
    tooltipBg: 'var(--bg-card)',
    tooltipBorder: 'var(--border)'
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <div className="page-header">
        <h1>Analytics Dashboard</h1>
        <p>Monitor system response latencies, source composition, and execution statistics.</p>
      </div>

      <div className="p-24" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        {/* Top Summary Stats */}
        <div className="stats-grid">
          <div className="stat-card blue">
            <div className="icon"><Database /></div>
            <div className="value">{stats?.total_sources ?? 0}</div>
            <div className="label">Total Datasets Connected</div>
          </div>
          <div className="stat-card cyan">
            <div className="icon"><BarChart3 /></div>
            <div className="value">{stats?.total_chunks_indexed ?? 0}</div>
            <div className="label">Indexed Vector Nodes</div>
          </div>
          <div className="stat-card green">
            <div className="icon"><HelpCircle /></div>
            <div className="value">{stats?.total_queries ?? 0}</div>
            <div className="label">Queries Addressed</div>
          </div>
          <div className="stat-card orange">
            <div className="icon"><Clock /></div>
            <div className="value">{stats?.avg_latency_ms ?? 0} ms</div>
            <div className="label">Average System Latency</div>
          </div>
        </div>

        {/* Charts Section */}
        {queries.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="emoji">📈</div>
              <h3>No analytical data available</h3>
              <p>Interact with the AI assistant first. Data charts will render automatically once queries are logged.</p>
            </div>
          </div>
        ) : (
          <>
            <div className="grid-2">
              {/* Latency Area Chart */}
              <div className="card">
                <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 20 }}>⏱️ Query Latency Over Time (ms)</h3>
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer>
                    <AreaChart data={queries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="created_at"
                        tickFormatter={(str) => new Date(str).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        stroke={chartTheme.textColor}
                        style={{ fontSize: 11 }}
                      />
                      <YAxis stroke={chartTheme.textColor} style={{ fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: chartTheme.tooltipBg,
                          borderColor: chartTheme.tooltipBorder,
                          borderRadius: '8px',
                          color: 'var(--text-primary)'
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="latency_ms"
                        name="Latency (ms)"
                        stroke="var(--accent-blue)"
                        fillOpacity={1}
                        fill="url(#colorLatency)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Source Distribution Pie Chart */}
              <div className="card">
                <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 20 }}>📊 Data Source Type Breakdown</h3>
                <div style={{ width: '100%', height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {breakdown.length === 0 || breakdown.every(b => b.value === 0) ? (
                    <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>No connected sources to analyze.</p>
                  ) : (
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie
                          data={breakdown.filter(b => b.value > 0)}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {breakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: chartTheme.tooltipBg,
                            borderColor: chartTheme.tooltipBorder,
                            borderRadius: '8px',
                            color: 'var(--text-primary)'
                          }}
                        />
                        <Legend verticalAlign="bottom" height={36} formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{value}</span>} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>

            {/* Detailed Query Log Table */}
            <div className="card">
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>📜 System Query Execution Logs</h3>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Model</th>
                      <th>Latency</th>
                      <th>Answer Size</th>
                      <th>Natural Language Prompt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Render matching latest logs first */}
                    {[...queries].reverse().map((q) => (
                      <tr key={q.id}>
                        <td style={{ whiteSpace: 'nowrap' }}>{new Date(q.created_at).toLocaleString()}</td>
                        <td className="font-mono text-xs" style={{ color: 'var(--accent-cyan)' }}>{q.model_used}</td>
                        <td style={{ fontWeight: 600 }}>{q.latency_ms?.toFixed(0)} ms</td>
                        <td>{q.answer_length} characters</td>
                        <td style={{ color: 'var(--text-primary)' }}>{q.question}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
