'use client'
import { useState, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { aiService, predictionApi } from '../../../services/api'
import { Search, Sparkles, ArrowRight, XCircle, Bot, Loader2, Zap } from 'lucide-react'

export default function BrowsePage() {
  const { equipment, addBooking, currentUser } = useApp()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [semanticMode, setSemanticMode] = useState(false)
  const [semanticResults, setSemanticResults] = useState(null)
  const [semanticLoading, setSemanticLoading] = useState(false)
  const [selected, setSelected] = useState(null)
  const [days, setDays] = useState(7)
  const [site, setSite] = useState('S001')
  const [projectType, setProjectType] = useState('Earthmoving')
  const [durationPrediction, setDurationPrediction] = useState(null)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingError, setBookingError] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState('')

  // Standard keyword filtered equipment list
  const filtered = equipment.filter(eq => {
    const q = query.toLowerCase()
    const matchQ = !q || eq.type?.toLowerCase().includes(q) || eq.id?.toLowerCase().includes(q) || eq.description?.toLowerCase().includes(q)
    const matchF = filter === 'All' || eq.type === filter
    return matchQ && matchF
  })

  // AI Semantic search
  const handleSemanticSearch = async () => {
    if (!query.trim()) return
    setSemanticLoading(true)
    try {
      const res = await aiService.semanticSearch(query, 6, filter !== 'All' ? filter : null)
      setSemanticResults(res.results || [])
    } catch {
      setSemanticResults(null)
    } finally {
      setSemanticLoading(false)
    }
  }

  // When equipment is selected, get CatBoost duration prediction
  useEffect(() => {
    if (!selected) { setDurationPrediction(null); return }
    const predict = async () => {
      const pred = await predictionApi.predictDuration(
        selected.type, selected.capacity_tons || selected.capacityTons || 25,
        projectType, currentUser?.id || 'C001', 'D001', selected.dailyRate, days
      )
      setDurationPrediction(pred)
    }
    predict()
  }, [selected, days, projectType, currentUser])

  // Confirm booking
  const confirmBooking = async () => {
    if (!selected) return
    setBookingLoading(true)
    setBookingError('')
    setBookingSuccess('')
    try {
      const startDate = new Date().toISOString().split('T')[0]
      const endDate = new Date(Date.now() + days * 86400000).toISOString().split('T')[0]
      await addBooking({
        equipmentId: selected.id,
        dailyRate: selected.dailyRate,
        totalDays: days,
        siteId: site,
        startDate,
        endDate,
      })
      setBookingSuccess(`✅ Booking submitted for ${selected.id}! Awaiting dealer approval.`)
      setTimeout(() => { setSelected(null); setBookingSuccess('') }, 2500)
    } catch (err) {
      setBookingError(err.message || 'Booking failed. Please try again.')
    } finally {
      setBookingLoading(false)
    }
  }

  // Display list: semantic results override if active
  const displayList = semanticMode && semanticResults
    ? equipment.filter(eq => semanticResults.some(r => (r.equipment_id || r.id) === eq.id))
        .map(eq => ({ ...eq, relevanceScore: semanticResults.find(r => (r.equipment_id || r.id) === eq.id)?.relevance_score, matchReason: semanticResults.find(r => (r.equipment_id || r.id) === eq.id)?.match_reason }))
        .concat(semanticResults.filter(r => !equipment.some(eq => eq.id === (r.equipment_id || r.id))).map(r => ({
          id: r.equipment_id || r.id,
          type: r.type || r.equipment_type || 'Equipment',
          status: 'Available',
          dailyRate: r.daily_rate_usd || 450,
          description: r.description || r.match_reason || '',
          healthScore: r.health_score || 85,
          relevanceScore: r.relevance_score,
          matchReason: r.match_reason,
          image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60',
        })))
    : filtered

  return (
    <div className="space-y-5 max-w-7xl">
      <div>
        <h2 className="text-sm font-bold text-white">Equipment Catalog</h2>
        <p className="text-2xs text-zinc-500 mt-0.5">
          {equipment.filter(e => e.status === 'Available').length} units available · AI Semantic Search powered by Sentence Transformers
        </p>
      </div>

      {/* Search & Filters */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-2.5 text-zinc-500" size={14} />
            <input
              value={query}
              onChange={e => { setQuery(e.target.value); if (!semanticMode) setSemanticResults(null) }}
              onKeyDown={e => e.key === 'Enter' && semanticMode && handleSemanticSearch()}
              placeholder={semanticMode ? 'Describe your project (e.g. heavy excavator rocky terrain)...' : 'Search by ID, type, or description...'}
              className="w-full pl-9 pr-4 py-2 bg-zinc-950 border border-zinc-800 rounded text-2xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#FFCD00]"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {['All', 'Excavator', 'Bulldozer', 'Crane', 'Grader'].map(t => (
              <button key={t} onClick={() => setFilter(t)}
                className={`px-3 py-1.5 rounded border text-2xs font-semibold transition-all ${filter === t ? 'bg-[#FFCD00] border-[#FFCD00] text-black font-bold' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-white'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 border-t border-zinc-900 pt-2">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={semanticMode} onChange={() => { setSemanticMode(!semanticMode); setSemanticResults(null) }} className="sr-only peer" />
            <div className="w-8 h-4 bg-zinc-800 rounded-full peer peer-checked:bg-[#FFCD00] after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-zinc-400 peer-checked:after:bg-black after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:after:translate-x-4" />
          </label>
          <Sparkles size={12} className="text-[#FFCD00]" />
          <span className="text-3xs text-zinc-500">AI Semantic Search (all-MiniLM-L6-v2 · Sentence Transformers)</span>
          {semanticMode && (
            <button onClick={handleSemanticSearch} disabled={semanticLoading || !query.trim()}
              className="ml-2 px-3 py-1 bg-[#FFCD00] text-black text-3xs font-bold rounded flex items-center gap-1.5 disabled:opacity-50">
              {semanticLoading ? <Loader2 size={10} className="animate-spin" /> : <Zap size={10} />}
              {semanticLoading ? 'Searching...' : 'Search'}
            </button>
          )}
          {semanticMode && semanticResults && (
            <span className="text-3xs text-emerald-400 font-mono">{semanticResults.length} vector matches</span>
          )}
        </div>
      </div>

      {/* Equipment Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {displayList.map(eq => (
          <div key={eq.id} className="bg-zinc-900/40 border border-zinc-800 rounded overflow-hidden flex flex-col hover:border-zinc-700 transition-all">
            <div className="h-32 bg-zinc-950 relative overflow-hidden border-b border-zinc-900">
              <div className="absolute inset-0 bg-cover bg-center opacity-60" style={{ backgroundImage: `url(${eq.image})` }} />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent" />
              <span className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded text-3xs font-bold uppercase z-10 border ${eq.status === 'Available' ? 'bg-emerald-900/40 border-emerald-700/40 text-emerald-400' : 'bg-zinc-900/60 border-zinc-700 text-zinc-500'}`}>
                {eq.status || 'Available'}
              </span>
              {eq.relevanceScore && (
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-3xs font-bold z-10 bg-[#FFCD00]/20 border border-[#FFCD00]/40 text-[#FFCD00]">
                  {Math.round(eq.relevanceScore * 100)}% match
                </span>
              )}
              <div className="absolute bottom-2.5 left-2.5 z-10">
                <p className="text-3xs text-[#FFCD00] font-mono">{eq.id}</p>
                <p className="text-sm font-bold text-white leading-tight">{eq.type}</p>
              </div>
            </div>
            <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
              {eq.matchReason && (
                <p className="text-3xs text-[#FFCD00]/80 bg-[#FFCD00]/5 border border-[#FFCD00]/10 rounded px-2 py-1 leading-relaxed">
                  🤖 {eq.matchReason}
                </p>
              )}
              <p className="text-3xs text-zinc-500 leading-relaxed line-clamp-2">{eq.description}</p>
              <div className="flex items-center justify-between text-2xs font-mono border-t border-zinc-900 pt-2">
                <div className="text-center"><p className="text-4xs text-zinc-600">Health</p><p className={`font-bold ${(eq.healthScore || eq.health_score) >= 80 ? 'text-emerald-400' : (eq.healthScore || eq.health_score) >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{eq.healthScore || eq.health_score || 85}%</p></div>
                <div className="text-center"><p className="text-4xs text-zinc-600">Engine/d</p><p className="text-zinc-300 font-bold">{eq.engineHoursPerDay ?? eq.engine_hours_per_day ?? 0}h</p></div>
                <div className="text-center"><p className="text-4xs text-zinc-600">Rate/day</p><p className="text-[#FFCD00] font-bold">${eq.dailyRate}</p></div>
              </div>
              <button onClick={() => { setSelected(eq); setBookingError('') }}
                disabled={eq.status !== 'Available'}
                className={`w-full py-2 rounded text-2xs font-bold transition-all flex items-center justify-center gap-1.5 ${eq.status === 'Available' ? 'bg-[#FFCD00] hover:bg-[#E5A900] text-black' : 'bg-zinc-900 text-zinc-600 cursor-not-allowed'}`}>
                {eq.status === 'Available' ? <><span>Book Asset</span><ArrowRight size={12} /></> : 'Unavailable'}
              </button>
            </div>
          </div>
        ))}
        {displayList.length === 0 && (
          <div className="col-span-4 text-center py-12 text-zinc-600 text-2xs">
            No equipment found. {semanticMode ? 'Try a different project description.' : 'Try different filters.'}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl w-full max-w-md space-y-5">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-bold text-white">{selected.type} Booking</h4>
                <p className="text-3xs text-zinc-500 font-mono mt-0.5">{selected.id} · ${selected.dailyRate}/day</p>
              </div>
              <button onClick={() => { setSelected(null); setBookingError('') }} className="text-zinc-500 hover:text-white"><XCircle size={18} /></button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-3xs text-zinc-600 uppercase mb-1">Duration (days)</label>
                <input type="number" min={1} max={90} value={days} onChange={e => setDays(Math.max(1, +e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-2xs text-white focus:outline-none focus:border-[#FFCD00]" />
              </div>
              <div>
                <label className="block text-3xs text-zinc-600 uppercase mb-1">Project Type</label>
                <select value={projectType} onChange={e => setProjectType(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-2xs text-white focus:outline-none focus:border-[#FFCD00]">
                  {['Earthmoving', 'Roadwork', 'Mining', 'Foundation', 'Demolition', 'Construction'].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-3xs text-zinc-600 uppercase mb-1">Site ID</label>
                <select value={site} onChange={e => setSite(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-2xs text-white focus:outline-none focus:border-[#FFCD00]">
                  {['S001', 'S002', 'S003', 'S004', 'S006'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {/* AI Duration Prediction */}
            {durationPrediction && (
              <div className="p-3 bg-[#FFCD00]/5 border border-[#FFCD00]/20 rounded space-y-1">
                <div className="flex items-center gap-1.5">
                  <Bot size={11} className="text-[#FFCD00]" />
                  <p className="text-3xs font-bold text-[#FFCD00]">CatBoost Duration Prediction</p>
                </div>
                <p className="text-3xs text-zinc-400">
                  Predicted actual rental: <span className="text-white font-bold">{durationPrediction.predicted_duration_days?.toFixed(1)} days</span>
                  {durationPrediction.deviation_from_plan > 0 && (
                    <span className="text-yellow-400 ml-2">({durationPrediction.deviation_from_plan > 0 ? '+' : ''}{durationPrediction.deviation_from_plan?.toFixed(1)} days variance)</span>
                  )}
                </p>
                <p className="text-4xs text-zinc-600">Recommendation: Book extra {Math.ceil(Math.abs(durationPrediction.deviation_from_plan || 1))} buffer days to avoid late penalties.</p>
              </div>
            )}

            <div className="p-3 bg-zinc-950 border border-zinc-900 rounded font-mono text-2xs space-y-1">
              <div className="flex justify-between text-zinc-500"><span>Daily Rate</span><span>${selected.dailyRate} × {days} days</span></div>
              <div className="flex justify-between text-white font-bold border-t border-zinc-900 pt-1 mt-1"><span>Total</span><span className="text-[#FFCD00] font-black">${selected.dailyRate * days}</span></div>
            </div>

            {bookingError && <div className="p-2 bg-red-950/20 border border-red-900/30 rounded text-red-400 text-3xs">{bookingError}</div>}
            {bookingSuccess && <div className="p-2 bg-emerald-950/20 border border-emerald-900/30 rounded text-emerald-400 text-3xs">{bookingSuccess}</div>}

            <button onClick={confirmBooking} disabled={bookingLoading}
              className="w-full py-2.5 bg-[#FFCD00] hover:bg-[#E5A900] text-black text-2xs font-bold rounded transition-all uppercase tracking-wide flex items-center justify-center gap-2 disabled:opacity-70">
              {bookingLoading ? <><Loader2 size={12} className="animate-spin" />Submitting...</> : '🚀 Submit Booking Request'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
