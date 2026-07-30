'use client'
import { useState, useRef, useEffect } from 'react'
import { Sparkles, Send } from 'lucide-react'

const REPLIES = [
  { kw: ['rock','terrain','dig','excavator'], text: 'Based on our historical similarity-based recommender, for wet/rocky terrains I recommend the CAT 336 Heavy Excavator (EQX1007) with rock-penetration bucket tips. Model weights project 94.2% completion speed efficiency vs smaller alternatives.', weights: { bucket_penetration_force: 0.88, ground_clearance: 0.72 } },
  { kw: ['trust','score'], text: 'Your Trust Score is 88/100 (High Reliability). Breakdown: +10 on-time QR check-in EQX1001, -5 for 4-day late return on Bulldozer EQX1003, +3 normal engine telemetry (no load abuse).', weights: { payment_on_time: 0.9, duration_adherence: -0.4 } },
  { kw: ['site','s003','near','closest','allocation'], text: 'MongoDB geospatial query shows CAT 313 Excavator (EQX1004) is 2.4 miles from Site S003. Mobilizing this unit reduces transport CO2 by 14% and logistics cost by $180.', weights: { mobilization_distance: -0.85, fuel_saving: 0.6 } },
  { kw: ['duration','extension','days'], text: 'CatBoost Rental Duration model: utility-pipe excavation projects extend by avg 4.2 days beyond estimates. Suggest booking EQX1004 for 14 instead of 10 days to avoid surcharges.', weights: { project_complexity: 0.72, weather_delay: 0.44 } },
  { kw: ['demand','forecast','available'], text: 'XGBoost Demand Forecast (next 4 weeks): Excavator demand +22%, Bulldozer demand +8%. Recommend booking EQX1004 or EQX1007 now before peak allocation window opens mid-August.', weights: { seasonal_index: 0.81, historical_avg: 0.64 } },
]

const DEFAULT = "I am the CAT AI Operations Assistant (Qwen 2.5 � Local Inference). I can explain equipment recommendations, predict rental durations, find the nearest available units, analyze your Trust Score, or forecast demand. Try asking about 'rocky terrain', 'my trust score', or 'nearest allocation to S003'."

export default function AssistantPage() {
  const [msgs, setMsgs] = useState([{ role: 'ai', text: DEFAULT, weights: null }])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, typing])

  const send = (e) => {
    e.preventDefault()
    if (!input.trim()) return
    const q = input.trim()
    setMsgs(p => [...p, { role: 'user', text: q, weights: null }])
    setInput('')
    setTyping(true)
    setTimeout(() => {
      const match = REPLIES.find(r => r.kw.some(k => q.toLowerCase().includes(k)))
      const reply = match ? { text: match.text, weights: match.weights } : {
        text: `Processing: "${q}". All operational parameters nominal. EQX1001 and EQX1004 have highest predicted utilization for mid-August. 2 active telemetry warnings on fleet. Ask about 'rocky terrain', 'trust score', or 'S003 allocation' for detailed analysis.`,
        weights: { advisory_confidence: 0.71 }
      }
      setMsgs(p => [...p, { role: 'ai', text: reply.text, weights: reply.weights }])
      setTyping(false)
    }, 900)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div>
        <h2 className="text-sm font-bold text-white">AI Operations Assistant</h2>
        <p className="text-2xs text-zinc-500 mt-0.5">Qwen 2.5 7B local inference � Explainable equipment recommendations � Natural-language fleet queries</p>
      </div>

      <div className="bg-zinc-900/40 border border-zinc-800 rounded overflow-hidden flex flex-col" style={{height:'520px'}}>
        {/* Header */}
        <div className="bg-zinc-950/80 border-b border-zinc-900 px-5 py-3 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-[#FFCD00]/10 rounded"><Sparkles size={13} className="text-[#FFCD00]" /></div>
            <div>
              <p className="text-2xs font-bold text-white">CAT AI Assistant</p>
              <p className="text-4xs text-zinc-500">Ollama � Qwen 2.5 7B � Sentence Transformers all-MiniLM-L6-v2</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping"></span>
            <span className="text-3xs text-emerald-400 font-mono">ONLINE</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-lg space-y-2 ${m.role === 'user' ? '' : ''}`}>
                <div className={`px-4 py-3 rounded-lg text-2xs leading-relaxed font-mono ${m.role === 'user' ? 'bg-[#FFCD00] text-black font-semibold' : 'bg-zinc-950 border border-zinc-800 text-zinc-300'}`}>
                  {m.text}
                </div>
                {m.weights && m.role === 'ai' && (
                  <div className="px-3 py-2 bg-zinc-950/60 border border-zinc-900 rounded text-4xs font-mono text-zinc-600 space-y-0.5">
                    <p className="text-3xs text-zinc-500 font-bold mb-1">Explainable weights:</p>
                    {Object.entries(m.weights).map(([k,v]) => (
                      <div key={k} className="flex justify-between gap-4">
                        <span>{k.replace(/_/g,' ')}</span>
                        <span className={+v > 0 ? 'text-emerald-400' : +v < 0 ? 'text-red-400' : 'text-zinc-500'}>{+v > 0 ? '+' : ''}{v}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex justify-start">
              <div className="px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-lg flex gap-1.5 items-center">
                <span className="h-1.5 w-1.5 bg-[#FFCD00] rounded-full animate-bounce"></span>
                <span className="h-1.5 w-1.5 bg-[#FFCD00] rounded-full animate-bounce [animation-delay:0.15s]"></span>
                <span className="h-1.5 w-1.5 bg-[#FFCD00] rounded-full animate-bounce [animation-delay:0.3s]"></span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form onSubmit={send} className="bg-zinc-950 border-t border-zinc-900 p-4 flex gap-3 shrink-0">
          <input value={input} onChange={e => setInput(e.target.value)}
            placeholder="Ask about rocky terrain, trust score, nearest allocation, demand forecast..."
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded px-4 py-2.5 text-2xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#FFCD00]" />
          <button type="submit" className="px-4 py-2.5 bg-[#FFCD00] hover:bg-[#E5A900] text-black rounded transition-all flex items-center gap-1.5 text-2xs font-bold">
            <Send size={12} /> Ask
          </button>
        </form>
      </div>

      {/* Quick prompts */}
      <div className="space-y-2">
        <p className="text-3xs text-zinc-600 font-semibold uppercase tracking-wider">Quick prompts</p>
        <div className="flex flex-wrap gap-2">
          {['Best excavator for rocky terrain?', 'Explain my trust score', 'Nearest unit to site S003', 'Predict rental duration for trenching', 'Demand forecast next 4 weeks'].map(q => (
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
