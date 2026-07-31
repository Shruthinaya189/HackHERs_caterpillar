'use client'
import { useState, useRef, useEffect } from 'react'
import { Sparkles, Send, Wifi, WifiOff, Bot, User } from 'lucide-react'
import { aiService } from '../../../services/api'
import { useApp } from '../../context/AppContext'

export default function AssistantPage() {
  const { equipment, rentals, trustScore, currentUser } = useApp()
  const [msgs, setMsgs] = useState([{
    role: 'ai',
    text: `I am the CAT AI Operations Assistant. I can help you with:\n• 🔍 **Equipment recommendations** for your project type and terrain\n• 📊 **Trust score analysis** and how to improve it\n• 📍 **Nearest unit allocation** to your site\n• ⏱️ **Rental duration predictions** for your project\n• 📈 **Demand forecasts** for planning ahead\n• 🔧 **Maintenance alerts** on your rented equipment\n\nTry asking: *"Best excavator for rocky terrain"* or *"Explain my trust score"*.`,
    weights: null,
    modelUsed: null,
  }])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [serviceStatus, setServiceStatus] = useState('checking')
  const bottomRef = useRef(null)
  const conversationHistory = useRef([])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, typing])

  // Health check on mount
  useEffect(() => {
    aiService.getHealth().then(h => {
      setServiceStatus(h.status === 'healthy' ? 'online' : 'fallback')
    }).catch(() => setServiceStatus('fallback'))
  }, [])

  const send = async (e) => {
    e?.preventDefault()
    const q = input.trim()
    if (!q) return

    const userMsg = { role: 'user', text: q, weights: null, modelUsed: null }
    setMsgs(prev => [...prev, userMsg])
    setInput('')
    setTyping(true)

    // Build context from current state
    const context = {
      user_role: currentUser?.role || 'consumer',
      user_name: currentUser?.name || 'Consumer',
      trust_score: trustScore,
      active_rentals: rentals.filter(r => ['Approved', 'In-Use', 'approved'].includes(r.status)).map(r => r.equipmentId || r.equipment_id),
      available_equipment_count: equipment.filter(e => e.status === 'Available').length,
      fleet_summary: equipment.slice(0, 5).map(e => ({ id: e.id, type: e.type, health: e.healthScore || e.health_score, status: e.status })),
    }

    conversationHistory.current.push({ role: 'user', content: q })

    try {
      const res = await aiService.askAssistant(q, conversationHistory.current.slice(-6), context)
      const aiReply = {
        role: 'ai',
        text: res.response || res.text || 'No response received.',
        weights: null,
        modelUsed: res.model_used || null,
        suggestions: res.quick_suggestions || [],
      }
      conversationHistory.current.push({ role: 'assistant', content: aiReply.text })
      setMsgs(prev => [...prev, aiReply])
    } catch {
      setMsgs(prev => [...prev, {
        role: 'ai',
        text: 'Connection error. Please check that the AI service is running (port 8002).',
        weights: null,
        modelUsed: null,
      }])
    } finally {
      setTyping(false)
    }
  }

  const quickPrompts = [
    'Best excavator for rocky terrain?',
    'Explain my trust score',
    'Which equipment needs maintenance soon?',
    'Predict rental duration for trenching project',
    'Demand forecast next 4 weeks',
    'Nearest available unit to Site S003',
  ]

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div>
        <h2 className="text-sm font-bold text-white">AI Operations Assistant</h2>
        <p className="text-2xs text-zinc-500 mt-0.5">Qwen 2.5 7B local inference · Explainable equipment recommendations · Fleet queries</p>
      </div>

      <div className="bg-zinc-900/40 border border-zinc-800 rounded overflow-hidden flex flex-col" style={{ height: '540px' }}>
        {/* Header */}
        <div className="bg-zinc-950/80 border-b border-zinc-900 px-5 py-3 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-[#FFCD00]/10 rounded"><Sparkles size={13} className="text-[#FFCD00]" /></div>
            <div>
              <p className="text-2xs font-bold text-white">CAT AI Assistant</p>
              <p className="text-4xs text-zinc-500">Ollama · Qwen 2.5 7B · Sentence Transformers all-MiniLM-L6-v2</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {serviceStatus === 'online' ? (
              <><Wifi size={11} className="text-emerald-400" /><span className="text-3xs text-emerald-400 font-mono">LIVE</span></>
            ) : serviceStatus === 'checking' ? (
              <span className="text-3xs text-zinc-500 font-mono">Connecting...</span>
            ) : (
              <><WifiOff size={11} className="text-yellow-400" /><span className="text-3xs text-yellow-400 font-mono">FALLBACK</span></>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-lg space-y-1.5 ${m.role === 'user' ? '' : ''}`}>
                <div className="flex items-start gap-2">
                  {m.role === 'ai' && (
                    <div className="mt-0.5 shrink-0 p-1 bg-[#FFCD00]/10 rounded"><Bot size={11} className="text-[#FFCD00]" /></div>
                  )}
                  <div className={`px-4 py-3 rounded-lg text-2xs leading-relaxed font-mono whitespace-pre-wrap ${m.role === 'user' ? 'bg-[#FFCD00] text-black font-semibold' : 'bg-zinc-950 border border-zinc-800 text-zinc-300'}`}>
                    {m.text}
                  </div>
                  {m.role === 'user' && (
                    <div className="mt-0.5 shrink-0 p-1 bg-zinc-800 rounded"><User size={11} className="text-zinc-400" /></div>
                  )}
                </div>
                {m.modelUsed && (
                  <p className="text-4xs text-zinc-600 font-mono ml-8">via {m.modelUsed}</p>
                )}
                {m.suggestions && m.suggestions.length > 0 && (
                  <div className="ml-8 flex flex-wrap gap-1 mt-1">
                    {m.suggestions.slice(0, 3).map(s => (
                      <button key={s} onClick={() => setInput(s)}
                        className="px-2 py-1 bg-zinc-900 border border-zinc-800 hover:border-[#FFCD00]/40 text-zinc-500 hover:text-white text-4xs rounded transition-all font-mono">
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex justify-start">
              <div className="px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-lg flex gap-1.5 items-center">
                <span className="h-1.5 w-1.5 bg-[#FFCD00] rounded-full animate-bounce" />
                <span className="h-1.5 w-1.5 bg-[#FFCD00] rounded-full animate-bounce [animation-delay:0.15s]" />
                <span className="h-1.5 w-1.5 bg-[#FFCD00] rounded-full animate-bounce [animation-delay:0.3s]" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form onSubmit={send} className="bg-zinc-950 border-t border-zinc-900 p-4 flex gap-3 shrink-0">
          <input value={input} onChange={e => setInput(e.target.value)}
            placeholder="Ask about terrain type, trust score, maintenance alerts, demand forecast..."
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded px-4 py-2.5 text-2xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#FFCD00]" />
          <button type="submit" disabled={!input.trim() || typing}
            className="px-4 py-2.5 bg-[#FFCD00] hover:bg-[#E5A900] text-black rounded transition-all flex items-center gap-1.5 text-2xs font-bold disabled:opacity-50">
            <Send size={12} />Ask
          </button>
        </form>
      </div>

      {/* Quick prompts */}
      <div className="space-y-2">
        <p className="text-3xs text-zinc-600 font-semibold uppercase tracking-wider">Quick prompts</p>
        <div className="flex flex-wrap gap-2">
          {quickPrompts.map(q => (
            <button key={q} onClick={() => setInput(q)}
              className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 hover:border-[#FFCD00]/40 hover:text-white text-zinc-500 text-3xs rounded transition-all font-mono">
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
