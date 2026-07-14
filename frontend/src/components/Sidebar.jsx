import { NavLink } from 'react-router-dom'
import { Globe, FileSpreadsheet, MessageSquare, BarChart3, Zap, Database, FileText, ShieldAlert, Settings, Briefcase } from 'lucide-react'

const navItems = [
  { to: '/',        icon: <BarChart3 />, label: 'Dashboard'  },
  { to: '/sources', icon: <Database />,     label: 'Data Connectors' },
  { to: '/chat',    icon: <MessageSquare />, label: 'AI Agent Chat' },
  { to: '/bi',      icon: <Zap />,           label: 'BI Sandbox (SQL & ML)' },
  { to: '/reports', icon: <FileText />,      label: 'Report Center' },
  { to: '/security',icon: <ShieldAlert />,   label: 'Security & Cost' },
  { to: '/aiops',   icon: <Settings />,      label: 'AI OS Ops' },
  { to: '/executive', icon: <Briefcase />,   label: 'Executive AI Room' },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🧠</div>
        <div>
          <h2>enterprisesHub</h2>
          <span>Enterprise AI OS</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        Powered by OpenRouter &amp; ChromaDB
      </div>
    </aside>
  )
}
