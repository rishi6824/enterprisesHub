import { useState, useEffect } from 'react'
import axios from 'axios'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts'
import { Shield, Coins, Key, Lock, Users, Activity } from 'lucide-react'
import { useToast } from '../components/Toast'

export default function SecurityCostPage() {
  const toast = useToast()
  const [costData, setCostData] = useState(null)
  const [loading, setLoading] = useState(true)

  // RBAC Mock Data
  const [users, setUsers] = useState([
    { id: 1, name: 'Rushikesh (Developer)', role: 'Administrator', access: 'Full Write/Delete' },
    { id: 2, name: 'Alice (Financial Analyst)', role: 'Data Analyst', access: 'Write/Read SQL Only' },
    { id: 3, name: 'Bob (Marketing Manager)', role: 'Reader', access: 'Read Only' }
  ])

  // Mock Audit Logs
  const auditLogs = [
    { time: '22:42:15', action: 'API Key generated for Notion sync service', user: 'Rushikesh', status: 'Success' },
    { time: '21:30:10', action: 'Executed SQL schema scan against E-commerce sales DB', user: 'Alice', status: 'Success' },
    { time: '19:15:44', action: 'Synchronized Web Crawl context for docs.enterprise-rag.ai', user: 'System (Sync)', status: 'Success' },
    { time: '18:02:11', action: 'Attempted to delete production vector namespace', user: 'Bob', status: 'Blocked (RBAC)' }
  ]

  useEffect(() => {
    async function fetchCosts() {
      try {
        const res = await axios.get('/api/bi/cost-tracking')
        setCostData(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchCosts()
  }, [])

  const handleRoleChange = (userId, newRole) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        let access = 'Read Only'
        if (newRole === 'Administrator') access = 'Full Write/Delete'
        if (newRole === 'Data Analyst') access = 'Write/Read SQL Only'
        return { ...u, role: newRole, access }
      }
      return u
    }))
    toast('User permissions updated successfully!', 'success')
  }

  const handleCreateKey = () => {
    toast('New OAuth Access Key generated: sk_live_rag_8f93...2d1', 'success')
  }

  const COLORS = ['#2563eb', '#06b6d4', '#10b981']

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
        <h1>Enterprise Security & Cost Control</h1>
        <p>Monitor OpenRouter API token expenditures, manage team access bounds, and audit active operations logs.</p>
      </div>

      <div className="p-24" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        {/* Token Costs Stats Row */}
        <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr' }}>
          
          {/* Spend Summary card */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyBetween: 'space-between', gap: 16 }}>
            <div>
              <div className="flex items-center gap-8" style={{ color: 'var(--accent-blue)', fontSize: 13, fontWeight: 600, textTransform: 'uppercase' }}>
                <Coins size={16} /> Token Expenditure
              </div>
              <h2 style={{ fontSize: 36, fontWeight: 800, color: '#fff', marginTop: 12 }}>
                ${costData?.total_spend.toFixed(2)}
              </h2>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                Aggregated billing index for current billing cycle.
              </p>
            </div>
            
            <div style={{ width: '100%', height: 120 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={costData?.model_costs}
                    cx="50%"
                    cy="50%"
                    innerRadius={30}
                    outerRadius={45}
                    paddingAngle={3}
                    dataKey="cost"
                  >
                    {costData?.model_costs.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Model expenditure chart */}
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>💸 Costs & Tokens by LLM Provider</h3>
            <div style={{ width: '100%', height: 180 }}>
              <ResponsiveContainer>
                <BarChart data={costData?.model_costs} layout="vertical" margin={{ left: 10, right: 10, top: 10 }}>
                  <XAxis type="number" stroke="var(--text-secondary)" style={{ fontSize: 10 }} />
                  <YAxis dataKey="name" type="category" stroke="var(--text-secondary)" style={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }} />
                  <Bar dataKey="cost" name="Expenditure ($)" fill="var(--accent-blue)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Security & RBAC control */}
        <div className="grid-2">
          
          {/* User access control */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Users size={16} color="var(--accent-blue)" /> Role-Based Access Control (RBAC)
              </h3>
              <span className="badge badge-ready">active protection</span>
            </div>
            
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Permissions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{u.name}</td>
                      <td>
                        <select 
                          className="input" 
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          style={{ padding: '4px 8px', fontSize: 12, height: 28, minHeight: 28, width: 140 }}
                        >
                          <option value="Administrator">Administrator</option>
                          <option value="Data Analyst">Data Analyst</option>
                          <option value="Reader">Reader</option>
                        </select>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.access}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* API Keys Configuration */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyBetween: 'space-between', gap: 16 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Key size={16} color="var(--accent-blue)" /> Client API Keys
              </h3>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Generate secure client credentials to connect external agents or synchronize data logs with the platform pipeline.
              </p>
            </div>

            <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="font-mono text-xs" style={{ color: 'var(--text-primary)' }}>sk_live_rag_4b1a...991</span>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>Created by Rushikesh | Expires never</div>
              </div>
              <span className="badge badge-ready" style={{ fontSize: 9 }}>active</span>
            </div>

            <button className="btn btn-secondary" onClick={handleCreateKey} style={{ width: 'fit-content' }}>
              <Lock size={14} /> Create API Access Key
            </button>
          </div>
        </div>

        {/* Audit Logs */}
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Activity size={16} color="var(--accent-blue)" /> Workspace Audit Trails
          </h3>
          
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action Triggered</th>
                  <th>Invoker</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log, idx) => (
                  <tr key={idx}>
                    <td className="font-mono text-xs">{log.time}</td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{log.action}</td>
                    <td>{log.user}</td>
                    <td>
                      <span className={`badge ${log.status === 'Success' ? 'badge-ready' : 'badge-error'}`}>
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
    </div>
  )
}
