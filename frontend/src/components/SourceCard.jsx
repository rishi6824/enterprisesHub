import { useState } from 'react'
import axios from 'axios'
import { useToast } from './Toast'

const TYPE_ICONS = { website: '🌐', excel: '📊', pdf: '📄', sheets: '📋' }
const TYPE_LABELS = { website: 'Website', excel: 'Excel / CSV', pdf: 'PDF', sheets: 'Google Sheets' }

export default function SourceCard({ source, onDeleted }) {
  const [deleting, setDeleting] = useState(false)
  const toast = useToast()

  const handleDelete = async () => {
    if (!confirm(`Delete "${source.name}"? This cannot be undone.`)) return
    setDeleting(true)
    try {
      await axios.delete(`/api/sources/${source.id}`)
      toast('Source deleted.', 'success')
      onDeleted(source.id)
    } catch {
      toast('Failed to delete source.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const statusBadge = () => {
    const map = {
      ready:    <span className="badge badge-ready">● Ready</span>,
      indexing: <span className="badge badge-indexing">⟳ Indexing</span>,
      pending:  <span className="badge badge-pending">… Pending</span>,
      error:    <span className="badge badge-error">✕ Error</span>,
    }
    return map[source.status] || null
  }

  return (
    <div className="source-card">
      <div className="source-card-header">
        <div className={`source-icon ${source.source_type}`}>
          {TYPE_ICONS[source.source_type] || '📁'}
        </div>
        <div style={{ flex: 1 }}>
          <div className="source-name">{source.name}</div>
          <div style={{ marginTop: 4 }}>
            <span className={`badge badge-${source.source_type}`}>
              {TYPE_LABELS[source.source_type] || source.source_type}
            </span>
          </div>
        </div>
        {statusBadge()}
      </div>

      <div className="source-meta">
        {source.url_or_path && (
          <div style={{ wordBreak: 'break-all', fontSize: 11 }}>
            🔗 {source.url_or_path.length > 60
              ? source.url_or_path.slice(0, 60) + '…'
              : source.url_or_path}
          </div>
        )}
        <div>📄 {source.page_count || 0} pages · 🧩 {source.chunk_count || 0} chunks</div>
        {source.created_at && (
          <div>🕐 {new Date(source.created_at).toLocaleDateString()}</div>
        )}
        {source.error_message && (
          <div style={{ color: 'var(--accent-red)', fontSize: 11 }}>
            ⚠ {source.error_message}
          </div>
        )}
      </div>

      {source.status === 'indexing' && (
        <div className="progress-bar">
          <div className="progress-bar-fill" style={{ width: '70%' }} />
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          className="btn btn-danger btn-sm"
          onClick={handleDelete}
          disabled={deleting}
        >
          {deleting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : '🗑 Delete'}
        </button>
      </div>
    </div>
  )
}
