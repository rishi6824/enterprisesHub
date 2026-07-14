import { useRef, useState } from 'react'
import axios from 'axios'
import { useToast } from './Toast'

export default function FileUploader({ onIndexed }) {
  const inputRef = useRef()
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const toast = useToast()

  const handleFile = async (file) => {
    if (!file) return
    const ext = file.name.split('.').pop().toLowerCase()
    if (!['pdf', 'xlsx', 'xls', 'csv'].includes(ext)) {
      toast('Unsupported file. Use PDF, XLSX, XLS, or CSV.', 'error')
      return
    }
    const form = new FormData()
    form.append('file', file)
    form.append('name', file.name)
    setUploading(true)
    try {
      await axios.post('/api/sources/file', form)
      toast(`"${file.name}" is being indexed…`, 'success')
      onIndexed?.()
    } catch (e) {
      toast(e.response?.data?.detail || 'Upload failed.', 'error')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div
      className={`drop-zone ${dragging ? 'dragging' : ''}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={e => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => {
        e.preventDefault(); setDragging(false)
        handleFile(e.dataTransfer.files[0])
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.xlsx,.xls,.csv"
        style={{ display: 'none' }}
        onChange={e => handleFile(e.target.files[0])}
      />
      {uploading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div className="spinner" style={{ width: 28, height: 28 }} />
          <p>Uploading…</p>
        </div>
      ) : (
        <>
          <div className="drop-icon">📂</div>
          <p><strong>Drop a file here</strong> or click to browse</p>
          <small>Supported: PDF, Excel (.xlsx), CSV</small>
        </>
      )}
    </div>
  )
}
