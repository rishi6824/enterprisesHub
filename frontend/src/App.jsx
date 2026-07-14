import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ToastProvider } from './components/Toast'
import Sidebar from './components/Sidebar'
import DashboardPage from './pages/DashboardPage'
import SourcesPage from './pages/SourcesPage'
import ChatPage from './pages/ChatPage'
import BIPage from './pages/BIPage'
import ReportPage from './pages/ReportPage'
import SecurityCostPage from './pages/SecurityCostPage'
import AIopsPage from './pages/AIopsPage'
import ExecutivePage from './pages/ExecutivePage'

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <div className="app-layout">
          <Sidebar />
          <main className="app-content">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/sources" element={<SourcesPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/bi" element={<BIPage />} />
              <Route path="/reports" element={<ReportPage />} />
              <Route path="/security" element={<SecurityCostPage />} />
              <Route path="/aiops" element={<AIopsPage />} />
              <Route path="/executive" element={<ExecutivePage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </ToastProvider>
  )
}
