'use client'
import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { Search, Sparkles, ArrowRight, XCircle } from 'lucide-react'

export default function BrowsePage() {
  const { equipment, addBooking } = useApp()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [semantic, setSemantic] = useState(false)
  const [selected, setSelected] = useState(null)
  const [days, setDays] = useState(5)
  const [site, setSite] = useState('S001')

  const filtered = equipment.filter(eq => {
    const q = query.toLowerCase()
    const matchQ = !q || eq.type.toLowerCase().includes(q) || eq.id.toLowerCase().includes(q) || eq.description.toLowerCase().includes(q)
    const matchF = filter === 'All' || eq.type === filter
    return matchQ && matchF
  })

  const confirm = () => {
    if (!selected) return
    addBooking({ equipmentId: selected.id, dailyRate: selected.dailyRate, totalDays: days, siteId: site,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + days*86400000).toISOString().split('T')[0] })
    setSelected(null)
  }

  return (
    <div className="space-y-5 max-w-7xl">
      <div>
        <h2 className="text-sm font-bold text-white">Equipment Catalog</h2>
        <p className="text-2xs text-zinc-500 mt-0.5">Search and book from the CAT fleet � {equipment.filter(e=>e.status==='Available').length} units available now</p>
      </div>

      {/* Search bar */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-2.5 text-zinc-500" size={14} />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder={semantic ? 'Describe your project (e.g. rocky terrain trenching)...' : 'Search by ID, type, or description...'}
              className="w-full pl-9 pr-4 py-2 bg-zinc-950 border border-zinc-800 rounded text-2xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#FFCD00]" />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {['All','Excavator','Bulldozer','Crane','Grader'].map(t => (
              <button key={t} onClick={() => setFilter(t)}
                className={`px-3 py-1.5 rounded border text-2xs font-semibold transition-all ${filter===t?'bg-[#FFCD00] border-[#FFCD00] text-black font-bold':'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-white'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-zinc-900 pt-2">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={semantic} onChange={() => setSemantic(!semantic)} className="sr-only peer" />
            <div className="w-8 h-4 bg-zinc-800 rounded-full peer peer-checked:bg-[#FFCD00] after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-zinc-400 peer-checked:after:bg-black after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:after:translate-x-4"></div>
          </label>
          <Sparkles size={12} className="text-[#FFCD00]" />
          <span className="text-3xs text-zinc-500">AI Semantic Search (all-MiniLM-L6-v2 � Sentence Transformers)</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map(eq => (
          <div key={eq.id} className="bg-zinc-900/40 border border-zinc-800 rounded overflow-hidden flex flex-col">
            <div className="h-32 bg-zinc-950 relative overflow-hidden border-b border-zinc-900">
              <div className="absolute inset-0 bg-cover bg-center opacity-60" style={{backgroundImage:`url(${eq.image})`}} />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent" />
              <span className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded text-3xs font-bold uppercase z-10 border ${eq.status==='Available'?'bg-emerald-900/40 border-emerald-700/40 text-emerald-400':'bg-zinc-900/60 border-zinc-700 text-zinc-500'}`}>{eq.status}</span>
              <div className="absolute bottom-2.5 left-2.5 z-10">
                <p className="text-3xs text-[#FFCD00] font-mono">{eq.id}</p>
                <p className="text-sm font-bold text-white leading-tight">{eq.type}</p>
              </div>
            </div>
            <div className="p-3 flex-1 flex flex-col justify-between space-y-3">
              <p className="text-3xs text-zinc-500 leading-relaxed line-clamp-2">{eq.description}</p>
              <div className="flex items-center justify-between text-2xs font-mono border-t border-zinc-900 pt-2">
                <div className="text-center"><p className="text-4xs text-zinc-600">Engine</p><p className="text-zinc-300 font-bold">{eq.engineHoursPerDay}h</p></div>
                <div className="text-center"><p className="text-4xs text-zinc-600">Idle</p><p className="text-zinc-500 font-bold">{eq.idleHoursPerDay}h</p></div>
                <div className="text-center"><p className="text-4xs text-zinc-600">Rate</p><p className="text-[#FFCD00] font-bold">${eq.dailyRate}</p></div>
              </div>
              <button onClick={() => setSelected(eq)} disabled={eq.status !== 'Available'}
                className={`w-full py-2 rounded text-2xs font-bold transition-all flex items-center justify-center gap-1.5 ${eq.status==='Available'?'bg-[#FFCD00] hover:bg-[#E5A900] text-black':'bg-zinc-900 text-zinc-600 cursor-not-allowed'}`}>
                {eq.status==='Available' ? <><span>Book Asset</span><ArrowRight size={12} /></> : 'Unavailable'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl w-full max-w-sm space-y-5">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-bold text-white">{selected.type} Booking</h4>
                <p className="text-3xs text-zinc-500 font-mono mt-0.5">{selected.id}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-zinc-500 hover:text-white"><XCircle size={18} /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-3xs text-zinc-600 uppercase mb-1">Duration (days)</label>
                <input type="number" min={1} max={60} value={days} onChange={e => setDays(Math.max(1,+e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-2xs text-white focus:outline-none" />
              </div>
              <div>
                <label className="block text-3xs text-zinc-600 uppercase mb-1">Site ID</label>
                <select value={site} onChange={e => setSite(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-2xs text-white focus:outline-none">
                  {['S001','S002','S003','S004','S006'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="p-3 bg-zinc-950 border border-zinc-900 rounded font-mono text-2xs space-y-1">
              <div className="flex justify-between text-zinc-500"><span>Daily Rate</span><span>${selected.dailyRate} � {days} days</span></div>
              <div className="flex justify-between text-white font-bold border-t border-zinc-900 pt-1 mt-1"><span>Total</span><span className="text-[#FFCD00] font-black">${selected.dailyRate * days}</span></div>
            </div>
            <button onClick={confirm} className="w-full py-2.5 bg-[#FFCD00] hover:bg-[#E5A900] text-black text-2xs font-bold rounded transition-all uppercase tracking-wide">
              Submit Booking Request ?
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
