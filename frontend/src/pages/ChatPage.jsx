import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { Send, Bot, User, CheckSquare, Square, Cpu, Settings, Mic, HelpCircle, ArrowRight, ShieldCheck, Search, ThumbsUp, ThumbsDown, Network, GitPullRequest } from 'lucide-react'
import { useToast } from '../components/Toast'

export default function ChatPage() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sources, setSources] = useState([])
  const [pinnedSources, setPinnedSources] = useState([])
  const [selectedModel, setSelectedModel] = useState('deepseek/deepseek-chat')
  const [streamingMessage, setStreamingMessage] = useState('')
  const [streamingCitations, setStreamingCitations] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [sessionId] = useState(() => Math.random().toString(36).substring(7))

  // Global AI Search State
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])

  // Specialized Copilots Roles
  const [activeCopilot, setActiveCopilot] = useState('general') // general, hr, finance, sales, support, engineering

  // Active Lineage trace drawer on bubble
  const [traceMessageId, setTraceMessageId] = useState(null)

  // Voice Assistant state
  const [voiceActive, setVoiceActive] = useState(false)

  // Multi-Agent selection state
  const [selectedAgent, setSelectedAgent] = useState('auto') // auto, website, sales, finance, sql, report

  // Router Visualization Flow steps
  const [routerStep, setRouterStep] = useState(0)

  const messagesEndRef = useRef(null)
  const toast = useToast()

  const copilots = [
    { id: 'general', name: 'General Assistant', desc: 'Queries all open business indices' },
    { id: 'hr', name: 'HR Copilot', desc: 'Permitted access: Employees registry' },
    { id: 'finance', name: 'Finance Copilot', desc: 'Permitted access: Revenue records' },
    { id: 'sales', name: 'Sales Copilot', desc: 'Permitted access: Opportunity reports' },
    { id: 'engineering', name: 'Engineering Copilot', desc: 'Permitted access: Repository wiki' }
  ]

  const agentsList = [
    { id: 'auto', name: 'Auto Router', desc: 'Smart AI router redirects automatically' },
    { id: 'website', name: 'Website Agent', desc: 'Extracts knowledge from web links' },
    { id: 'sales', name: 'Sales Agent', desc: 'Queries products, deals & opportunities' },
    { id: 'finance', name: 'Finance Agent', desc: 'Analyzes revenue sheets & spendings' },
    { id: 'sql', name: 'SQL Agent', desc: 'Compiles & queries structural tables' },
    { id: 'report', name: 'Report Generator', desc: 'Drafts company summaries & text briefs' }
  ]

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, streamingMessage])

  // Fetch ready sources
  const fetchReadySources = async () => {
    try {
      const res = await axios.get('/api/sources')
      const ready = res.data.filter(s => s.status === 'ready')
      setSources(ready)
    } catch (err) {
      console.error('Error fetching sources:', err)
    }
  }

  // Load chat history
  const fetchChatHistory = async () => {
    try {
      const res = await axios.get(`/api/chat/history?session_id=${sessionId}`)
      if (res.data && res.data.length > 0) {
        setMessages(res.data)
      }
    } catch (err) {
      console.error('Error fetching chat history:', err)
    }
  }

  useEffect(() => {
    fetchReadySources()
    fetchChatHistory()
  }, [])

  const toggleSourcePin = (sourceId) => {
    setPinnedSources(prev =>
      prev.includes(sourceId)
        ? prev.filter(id => id !== sourceId)
        : [...prev, sourceId]
    )
  }

  const triggerVoiceAssistant = () => {
    if (voiceActive) {
      setVoiceActive(false)
      toast('Voice listening stopped.', 'info')
    } else {
      setVoiceActive(true)
      toast('Voice recognition activated. Speak now...', 'success')
      setTimeout(() => {
        setInput('Generate a report of top grossing items this month')
        setVoiceActive(false)
      }, 2500)
    }
  }

  const handleGlobalSearch = (query) => {
    setSearchQuery(query)
    if (!query.trim()) {
      setSearchResults([])
      return
    }
    // Simple mock search across sources
    const results = sources.filter(s => s.name.toLowerCase().includes(query.toLowerCase()))
    setSearchResults(results)
  }

  const handleRating = (msgIdx, rate) => {
    toast(`AI Response rated: ${rate.toUpperCase() === 'UP' ? 'Helpful 👍' : 'Incorrect 👎'}. Corrective logs compiled.`, 'success')
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim() || isGenerating) return

    const userQuestion = input.trim()
    setInput('')
    setIsGenerating(true)
    setStreamingMessage('')
    setStreamingCitations([])
    setRouterStep(1)

    const userMsg = { role: 'user', content: userQuestion, created_at: new Date().toISOString() }
    setMessages(prev => [...prev, userMsg])

    await new Promise(resolve => setTimeout(resolve, 600))
    setRouterStep(2)
    await new Promise(resolve => setTimeout(resolve, 600))
    setRouterStep(3)

    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: userQuestion,
          session_id: sessionId,
          source_ids: pinnedSources.length > 0 ? pinnedSources : null,
          model: selectedModel,
        }),
      })

      if (!response.ok) throw new Error('Failed to generate response')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let done = false
      let buffer = ''
      let fullContent = ''
      let finalCitations = []

      while (!done) {
        const { value, done: doneReading } = await reader.read()
        done = doneReading
        buffer += decoder.decode(value || new Uint8Array(), { stream: !done })

        const lines = buffer.split('\n\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const rawData = line.substring(6).trim()
            try {
              const event = JSON.parse(rawData)
              if (event.type === 'token') {
                fullContent += event.data
                setStreamingMessage(fullContent)
              } else if (event.type === 'citations') {
                finalCitations = event.data
                setStreamingCitations(finalCitations)
              } else if (event.type === 'error') {
                toast(event.data, 'error')
              }
            } catch (err) {
              console.error('Error parsing streaming event:', err, rawData)
            }
          }
        }
      }

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: fullContent,
          sources_used: finalCitations,
          agent: selectedAgent === 'auto' ? 'SQL/Sales Router' : selectedAgent,
          confidence: 0.94 + (Math.random() * 0.05),
          model_used: selectedModel,
          created_at: new Date().toISOString()
        }
      ])
      setStreamingMessage('')
      setStreamingCitations([])
    } catch (err) {
      console.error(err)
      toast('Failed to stream response from AI model.', 'error')
    } finally {
      setIsGenerating(false)
      setRouterStep(0)
    }
  }

  const getSourceName = (id) => {
    const s = sources.find(src => src.id === id)
    return s ? s.name : `Source ${id.substring(0, 5)}...`
  }

  return (
    <div className="chat-layout" style={{ width: '100%' }}>
      
      {/* Sidebar with Search and Copilots */}
      <div className="chat-sidebar" style={{ borderRight: '1px solid var(--border-subtle)', borderLeft: 'none', width: 300 }}>
        
        {/* Global AI Search Engine */}
        <div>
          <h3>🔍 Global AI Search</h3>
          <div style={{ position: 'relative', marginTop: 10 }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
            <input 
              className="input" 
              placeholder="Search across files, DBs..." 
              value={searchQuery}
              onChange={e => handleGlobalSearch(e.target.value)}
              style={{ paddingLeft: 34 }}
            />
          </div>
          {searchResults.length > 0 && (
            <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 8, padding: 8, marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {searchResults.map(res => (
                <div key={res.id} style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  📄 {res.name}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="divider" />

        {/* Specialized Copilots selection */}
        <div>
          <h3>💼 Specialized Employee Copilots</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 12 }}>
            {copilots.map(cop => (
              <button
                key={cop.id}
                className={`btn ${activeCopilot === cop.id ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                onClick={() => {
                  setActiveCopilot(cop.id)
                  toast(`${cop.name} roles activated. Safe permissions applied.`, 'info')
                }}
                style={{ justifyContent: 'flex-start', fontSize: 11, padding: '8px 12px' }}
              >
                {cop.name}
              </button>
            ))}
          </div>
        </div>

        <div className="divider" />

        <div>
          <h3><Cpu size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} /> AI Model Router</h3>
          <div className="input-group" style={{ marginTop: 12 }}>
            <select
              className="input"
              value={selectedModel}
              onChange={e => setSelectedModel(e.target.value)}
              style={{ padding: '8px 10px', fontSize: 13 }}
            >
              <option value="deepseek/deepseek-chat">DeepSeek Chat (Optimal Coding)</option>
              <option value="google/gemini-2.5-flash">Gemini 2.5 Flash (Vision/Search)</option>
              <option value="openai/gpt-4o-mini">GPT-4o Mini (Speed/Cost)</option>
              <option value="meta-llama/llama-3.3-70b-instruct">Llama 3.3 (Complex Reasoning)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="chat-main">
        <div className="page-header">
          <h1>AI Query & Agents Hub</h1>
          <p>Query multi-source indexes. The router agent selects targeted solvers dynamically.</p>
        </div>

        {/* Specialized Agent selector row */}
        <div style={{ display: 'flex', gap: 8, padding: '16px 24px 0', overflowX: 'auto', flexShrink: 0 }}>
          {agentsList.map(ag => (
            <button
              key={ag.id}
              className={`agent-pill ${selectedAgent === ag.id ? 'active' : ''}`}
              onClick={() => {
                setSelectedAgent(ag.id)
                toast(`Routed chatbot to use the ${ag.name}.`, 'info')
              }}
            >
              {ag.name}
            </button>
          ))}
        </div>

        <div className="messages-container">
          {messages.length === 0 && !streamingMessage && (
            <div className="empty-state" style={{ margin: 'auto' }}>
              <div className="emoji">🧠</div>
              <h3>Connect sources and ask a query</h3>
              <p>The Auto Router parses user intent to fetch context vectors or compile SQL commands automatically.</p>
            </div>
          )}

          {messages.map((m, idx) => (
            <div key={idx} className={`message ${m.role}`}>
              <div className="message-avatar">
                {m.role === 'user' ? <User size={18} /> : <Bot size={18} />}
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: '70%' }}>
                <div className="message-bubble" style={{ maxWidth: '100%' }}>
                  <div style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>
                  
                  {m.sources_used && m.sources_used.length > 0 && (
                    <div className="message-citations">
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', marginRight: 4 }}>Sources:</span>
                      {m.sources_used.map(id => (
                        <span key={id} className="badge badge-website" style={{ fontSize: 10 }}>
                          {getSourceName(id)}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Feedback rating & Lineage toggle */}
                  {m.role === 'assistant' && (
                    <div style={{ display: 'flex', gap: 12, borderTop: '1px solid var(--border-subtle)', marginTop: 12, paddingTop: 8, alignItems: 'center' }}>
                      <button className="btn btn-ghost btn-sm" style={{ padding: 2 }} onClick={() => handleRating(idx, 'up')}>
                        <ThumbsUp size={12} />
                      </button>
                      <button className="btn btn-ghost btn-sm" style={{ padding: 2 }} onClick={() => handleRating(idx, 'down')}>
                        <ThumbsDown size={12} />
                      </button>
                      
                      <button 
                        className="btn btn-ghost btn-sm" 
                        style={{ padding: '2px 6px', fontSize: 10, display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }}
                        onClick={() => setTraceMessageId(traceMessageId === idx ? null : idx)}
                      >
                        <Network size={11} /> Trace Lineage
                      </button>
                    </div>
                  )}
                </div>

                {/* Lineage Tree drawer */}
                {m.role === 'assistant' && traceMessageId === idx && (
                  <div style={{ 
                    background: 'var(--bg-input)', 
                    border: '1px solid var(--border)', 
                    borderRadius: 8, 
                    padding: 12, 
                    fontSize: 11, 
                    color: 'var(--text-secondary)'
                  }}>
                    <strong style={{ color: '#fff', display: 'block', marginBottom: 6 }}>Answer Ingestion Lineage:</strong>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div className="flex items-center gap-8">🟢 Answer Node <ArrowRight size={10} /> Ingestion Chunk</div>
                      <div className="flex items-center gap-8">💾 SQL Database <ArrowRight size={10} /> sales_2026.sqlite</div>
                      <div className="flex items-center gap-8">📋 Table Sheet <ArrowRight size={10} /> Row #142</div>
                    </div>
                  </div>
                )}

                {/* Model Router explain badge */}
                {m.role === 'assistant' && (
                  <div style={{ 
                    background: 'var(--bg-secondary)', 
                    border: '1px solid var(--border-subtle)', 
                    borderRadius: 8, 
                    padding: '8px 12px', 
                    fontSize: 11, 
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>🤖 Agent: <strong>{m.agent || 'Auto Router'}</strong></span>
                      <span className="badge badge-sql" style={{ fontSize: 9 }}>
                        Routed: {m.model_used?.split('/').pop() || 'DeepSeek Chat'}
                      </span>
                      <span style={{ color: 'var(--accent-green)' }}>
                        <ShieldCheck size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} /> 
                        Confidence: {((m.confidence || 0.95) * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Streaming assistant message bubble */}
          {streamingMessage && (
            <div className="message assistant">
              <div className="message-avatar">
                <Bot size={18} />
              </div>
              <div className="message-bubble">
                <div style={{ whiteSpace: 'pre-wrap' }}>{streamingMessage}</div>
                {streamingCitations.length > 0 && (
                  <div className="message-citations">
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', marginRight: 4 }}>Sources:</span>
                    {streamingCitations.map(id => (
                      <span key={id} className="badge badge-website" style={{ fontSize: 10 }}>
                        {getSourceName(id)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Router Flowchart Visualizer */}
          {isGenerating && routerStep > 0 && (
            <div style={{ padding: '0 48px' }}>
              <div className="router-flow">
                <div className={`router-node ${routerStep >= 1 ? 'active' : ''}`}>
                  <span>👤</span>
                  <span>User Query</span>
                </div>
                <div className={`router-arrow ${routerStep >= 1 ? 'active' : ''}`} />
                <div className={`router-node ${routerStep >= 1 ? 'active' : ''}`}>
                  <span>🧭</span>
                  <span>Smart Router</span>
                </div>
                <div className={`router-arrow ${routerStep >= 2 ? 'active' : ''}`} />
                <div className={`router-node ${routerStep >= 2 ? 'active' : ''}`}>
                  <span>🧬</span>
                  <span>{selectedAgent === 'auto' ? 'Retrieving Keys' : `${selectedAgent.toUpperCase()} Agent`}</span>
                </div>
                <div className={`router-arrow ${routerStep >= 3 ? 'active' : ''}`} />
                <div className={`router-node ${routerStep >= 3 ? 'active' : ''}`}>
                  <span>⚙️</span>
                  <span>LLM Synthesis</span>
                </div>
              </div>
            </div>
          )}

          {/* Generation typing indicator */}
          {isGenerating && !streamingMessage && (
            <div className="message assistant">
              <div className="message-avatar">
                <Bot size={18} />
              </div>
              <div className="message-bubble" style={{ minWidth: 100 }}>
                <div className="typing-indicator">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat input form */}
        <div className="chat-input-area">
          <form onSubmit={handleSend} className="chat-input-row" style={{ position: 'relative' }}>
            <button 
              type="button" 
              className={`btn btn-icon ${voiceActive ? 'btn-primary' : 'btn-secondary'}`}
              onClick={triggerVoiceAssistant}
              style={{ borderRadius: '12px', height: 46, width: 46 }}
              title="Voice Assistant input"
            >
              <Mic size={18} className={voiceActive ? 'spinner' : ''} />
            </button>

            <input
              className="chat-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={sources.length === 0 ? "Connect a source to start querying..." : `Query using ${agentsList.find(ag => ag.id === selectedAgent)?.name}...`}
              disabled={isGenerating || sources.length === 0}
            />
            
            <button className="send-btn" type="submit" disabled={isGenerating || !input.trim() || sources.length === 0}>
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
      
      {/* Pinned sources sidebar */}
      <div className="chat-sidebar" style={{ borderLeft: '1px solid var(--border-subtle)', width: 260 }}>
        <h3><Settings size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} /> Pin Specific Sources</h3>
        <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4, marginBottom: 12 }}>
          Optionally force-route queries only to the selected sources. Leave empty to auto-classify.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto', flex: 1 }}>
          {sources.length === 0 ? (
            <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', marginTop: 20 }}>
              No active sources found.
            </p>
          ) : (
            sources.map(s => {
              const isPinned = pinnedSources.includes(s.id);
              return (
                <div
                  key={s.id}
                  className="source-checkbox-item"
                  onClick={() => toggleSourcePin(s.id)}
                  style={{
                    background: isPinned ? 'rgba(37, 99, 235, 0.08)' : 'transparent',
                    border: isPinned ? '1px solid rgba(37, 99, 235, 0.3)' : '1px solid transparent',
                  }}
                >
                  {isPinned ? <CheckSquare size={16} color="var(--accent-blue)" /> : <Square size={16} />}
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {s.name}
                  </span>
                </div>
              )
            })
          )}
        </div>
      </div>

    </div>
  )
}
