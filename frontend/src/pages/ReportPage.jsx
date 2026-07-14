import { useState } from 'react'
import axios from 'axios'
import { FileText, Sparkles, Download, HelpCircle, CheckCircle, RefreshCw, Layout, Play } from 'lucide-react'
import { useToast } from '../components/Toast'

export default function ReportPage() {
  const [template, setTemplate] = useState('sales')
  const [isGenerating, setIsGenerating] = useState(false)
  const [reportData, setReportData] = useState(null)
  
  // Slide Deck States
  const [generateSlides, setGenerateSlides] = useState(false)
  const [slidesData, setSlidesData] = useState(null)
  const [slidesLoading, setSlidesLoading] = useState(false)
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0)

  const toast = useToast()

  const handleGenerate = async () => {
    setIsGenerating(true)
    setReportData(null)
    setSlidesData(null)
    setCurrentSlideIdx(0)
    
    try {
      const res = await axios.post('/api/bi/report-generate', {
        template: template,
        include_charts: true
      })
      setReportData(res.data)
      toast('Report content compiled successfully!', 'success')
      
      // If generate slides checkbox is checked
      if (generateSlides) {
        setSlidesLoading(true)
        const slidesRes = await axios.post('/api/bi/presentation-generate', {
          topic: res.data.title
        })
        setSlidesData(slidesRes.data)
        setSlidesLoading(false)
        toast('Presentation slides compiled successfully!', 'success')
      }
    } catch (err) {
      console.error(err)
      toast('Report generation failed.', 'error')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownload = (format) => {
    toast(`Downloading document bundle as ${format.toUpperCase()}...`, 'success')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <div className="page-header">
        <h1>AI Report Center & Presentation Generator</h1>
        <p>Synthesize operational audits and compile PowerPoint presentation slide decks automatically.</p>
      </div>

      <div className="p-24" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div className="grid-2" style={{ gridTemplateColumns: '1fr 2fr' }}>
          
          {/* Controls Card */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>Create New Audit Report</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Choose a template. The AI consolidates all linked sources, performs semantic sweeps, and compiles metrics.
            </p>

            <div className="input-group">
              <label className="input-label">Audit Template</label>
              <select className="input" value={template} onChange={e => setTemplate(e.target.value)}>
                <option value="sales">Weekly Sales & Revenue Review</option>
                <option value="inventory">Monthly Supply Chain Inventory Audit</option>
                <option value="website">SEO & Active Ingestion Health Audit</option>
              </select>
            </div>

            {/* Checkbox for Slide Generation */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <input 
                type="checkbox" 
                id="genSlides" 
                checked={generateSlides} 
                onChange={e => setGenerateSlides(e.target.checked)} 
                style={{ cursor: 'pointer', accentColor: 'var(--accent-blue)', width: 16, height: 16 }}
              />
              <label htmlFor="genSlides" style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                Generate PowerPoint Presentation Slides
              </label>
            </div>

            <button className="btn btn-primary" onClick={handleGenerate} disabled={isGenerating}>
              {isGenerating ? <RefreshCw className="spinner" size={16} /> : <Sparkles size={16} />}
              Compile Report Bundle
            </button>
          </div>

          {/* Guidelines / Help Card */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Guidelines & Formatting</h3>
            <ul style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 8, paddingLeft: 16 }}>
              <li><strong>Sales Review:</strong> Compiles metrics from SQLite databases.</li>
              <li><strong>Supply Audit:</strong> Scans inventory tables. Checks supplier logs and flags shortages.</li>
              <li><strong>SEO Audit:</strong> Traverses HTML headers on linked URLs. Checks readability and meta structures.</li>
              <li><strong>PowerPoint Slides:</strong> Extracts slide bullet points and compiles speaker notes.</li>
            </ul>
          </div>
        </div>

        {/* Loading status */}
        {isGenerating && (
          <div className="card flex items-center justify-center" style={{ padding: 40 }}>
            <div style={{ textAlign: 'center' }}>
              <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto 12px' }} />
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Synthesizing index datasets and compiling PDF content pages...</p>
            </div>
          </div>
        )}

        {reportData && (
          <div className="grid-2">
            
            {/* Written report sheet */}
            <div className="card" style={{ background: '#0b0f19', border: '1px solid var(--border)', padding: 32, display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Date Compiled: {reportData.date}</span>
                <span className="badge badge-ready">Draft Ready</span>
              </div>

              <div>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: '#fff' }}>{reportData.title}</h2>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Prepared by enterprisesHub AI Agent</div>
              </div>

              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', padding: 16, borderRadius: 8 }}>
                <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: 4 }}>Key Takeaway</span>
                <p style={{ fontSize: 13, color: 'var(--text-primary)', fontStyle: 'italic', lineHeight: 1.5 }}>
                  "{reportData.takeaway}"
                </p>
              </div>

              <div className="grid-3" style={{ gap: 12 }}>
                {reportData.metrics.map((m, idx) => (
                  <div key={idx} style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 8, padding: 12, textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{m.label}</div>
                    <strong style={{ fontSize: 15, color: '#fff' }}>{m.value}</strong>
                    <div style={{ fontSize: 10, color: m.change.includes('+') ? 'var(--accent-green)' : 'var(--text-muted)', marginTop: 2 }}>{m.change}</div>
                  </div>
                ))}
              </div>

              <div className="divider" />

              <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }} className="markdown-body">
                {/* Simulated Markdown body content */}
                <h3 style={{ color: '#fff', fontSize: 15, fontWeight: 700, margin: '14px 0 6px' }}>Detailed Audit Breakdown</h3>
                <p>{reportData.markdown}</p>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                <button className="btn btn-secondary btn-sm" onClick={() => handleDownload('pdf')}>
                  <Download size={12} /> Export PDF
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => handleDownload('xlsx')}>
                  <Download size={12} /> Export Excel
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => handleDownload('docx')}>
                  <Download size={12} /> Export Word
                </button>
              </div>
            </div>

            {/* Slide Presentation View */}
            {slidesData ? (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Layout size={16} color="var(--accent-blue)" /> Generated Slide Presentation
                </h3>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  A total of {slidesData.slides.length} slides were generated for: <em>{slidesData.title}</em>
                </p>

                {/* Presentation Preview Screen */}
                <div style={{ 
                  background: '#040812', 
                  border: '1px solid var(--border)', 
                  borderRadius: 12, 
                  padding: 24, 
                  aspectRatio: '16/9', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  justifyContent: 'space-between',
                  boxShadow: '0 0 20px rgba(0,0,0,0.4)',
                  position: 'relative'
                }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge badge-sql" style={{ fontSize: 9 }}>Slide {slidesData.slides[currentSlideIdx].slide_num} of {slidesData.slides.length}</span>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>enterprisesHub Deck v1.0</span>
                    </div>
                    <h4 style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginTop: 16 }}>
                      {slidesData.slides[currentSlideIdx].title}
                    </h4>
                    <ul style={{ fontSize: 12, color: 'var(--text-secondary)', paddingLeft: 16, marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {slidesData.slides[currentSlideIdx].bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
                    <button 
                      className="btn btn-secondary btn-sm" 
                      onClick={() => setCurrentSlideIdx(prev => Math.max(0, prev - 1))}
                      disabled={currentSlideIdx === 0}
                    >
                      Prev
                    </button>
                    <button 
                      className="btn btn-secondary btn-sm" 
                      onClick={() => setCurrentSlideIdx(prev => Math.min(slidesData.slides.length - 1, prev + 1))}
                      disabled={currentSlideIdx === slidesData.slides.length - 1}
                    >
                      Next
                    </button>
                  </div>
                </div>

                {/* Presenter Notes */}
                <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: 12, fontSize: 12 }}>
                  <strong style={{ color: '#fff', display: 'block', marginBottom: 4 }}>🎤 Speaker Notes:</strong>
                  <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.4 }}>
                    "{slidesData.slides[currentSlideIdx].notes}"
                  </p>
                </div>

                <button 
                  className="btn btn-primary btn-sm" 
                  onClick={() => handleDownload('pptx')}
                  style={{ alignSelf: 'flex-start' }}
                >
                  <Download size={12} /> Download PowerPoint (.pptx)
                </button>
              </div>
            ) : (
              generateSlides && !slidesLoading && (
                <div className="card flex items-center justify-center" style={{ height: '100%', border: '1px dashed var(--border-subtle)' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div className="emoji">📊</div>
                    <h3>Slides Ready for Generation</h3>
                    <p>Compile a report bundle above with the slide compiler checkbox selected.</p>
                  </div>
                </div>
              )
            )}

            {slidesLoading && (
              <div className="card flex items-center justify-center" style={{ height: '100%', padding: 40 }}>
                <div style={{ textAlign: 'center' }}>
                  <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto 12px' }} />
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Compiling slide structure and presenter notes...</p>
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  )
}
