'use client'
import { useState, useEffect } from 'react'
import { predictionApi } from '../../../services/api'
import { useApp } from '../../context/AppContext'
import { TrendingUp, Loader2, RefreshCw, BarChart3 } from 'lucide-react'

const TYPES = ['Excavator', 'Bulldozer', 'Crane', 'Grader', 'Loader']
const COLORS = ['#FFCD00', '#38BDF8', '#A78BFA', '#34D399', '#F97316']

export default function DemandForecastPage() {
  const { equipment } = useApp()
  const [predictions, setPredictions] = useState([])
  const [loading, setLoading] = useState(false)
  const [dealerId, setDealerId] = useState('D001')
  const [weeksAhead, setWeeksAhead] = useState(4)
  const [error, setError] = useState('')

  const runForecast = async () => {
    setLoading(true)
    setError('')
    try {
      // Generate dates for next N weeks
      const dates = []
      for (let i = 0; i < weeksAhead; i++) {
        const d = new Date()
        d.setDate(d.getDate() + i * 7)
        dates.push(d.toISOString().split('T')[0])
      }

      const results = []
      for (const type of TYPES) {
        const weekData = []
        for (const date of dates) {
          const pred = await predictionApi.predictDemand(dealerId, type, date)
          weekData.push({
            date,
            demand: pred.predicted_demand,
            week: `W${dates.indexOf(date) + 1}`,
          })
        }
        results.push({ type, data: weekData })
      }
      setPredictions(results)
    } catch (err) {
      setError('Forecast failed. Check that Module 1 (port 8001) is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { runForecast() }, [])

  const maxDemand = Math.max(...predictions.flatMap(p => p.data.map(d => d.demand)), 10)

  // Get total demand per week
  const weeks = weeksAhead > 0
    ? Array.from({ length: weeksAhead }, (_, i) => {
        const d = new Date()
        d.setDate(d.getDate() + i * 7)
        return `W${i + 1} (${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`
      })
    : []

  const totalByWeek = weeks.map((_, wi) => ({
    label: weeks[wi],
    total: predictions.reduce((sum, p) => sum + (p.data[wi]?.demand || 0), 0),
  }))

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-white">XGBoost Demand Forecast</h2>
          <p className="text-2xs text-zinc-500 mt-0.5">
            Trained on {'>'}6,000 rental records · Predicts equipment demand by type, dealer, and date
          </p>
        </div>
        <button onClick={runForecast} disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white text-3xs rounded transition-all disabled:opacity-50">
          <RefreshCw size={11} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Forecasting...' : 'Re-run Forecast'}
        </button>
      </div>

      {/* Controls */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded p-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-3xs text-zinc-600 uppercase mb-1">Dealer ID</label>
            <select value={dealerId} onChange={e => setDealerId(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-2xs text-white focus:outline-none focus:border-[#FFCD00]">
              {['D001', 'D002', 'D003', 'D004', 'D005'].map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-3xs text-zinc-600 uppercase mb-1">Forecast Horizon</label>
            <select value={weeksAhead} onChange={e => setWeeksAhead(parseInt(e.target.value))}
              className="bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-2xs text-white focus:outline-none focus:border-[#FFCD00]">
              {[2, 4, 6, 8].map(w => <option key={w} value={w}>{w} Weeks</option>)}
            </select>
          </div>
          <button onClick={runForecast} disabled={loading}
            className="px-4 py-2 bg-[#FFCD00] hover:bg-[#E5A900] text-black text-2xs font-bold rounded transition-all flex items-center gap-1.5 disabled:opacity-60">
            {loading ? <><Loader2 size={12} className="animate-spin" />Running...</> : <><TrendingUp size={12} />Run Forecast</>}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-950/20 border border-red-900/30 rounded text-red-400 text-2xs">{error}</div>
      )}

      {/* Per-Type Bar Chart */}
      {predictions.length > 0 && (
        <div className="bg-zinc-900/40 border border-zinc-800 rounded p-5 space-y-5">
          <p className="text-2xs font-bold text-white uppercase tracking-wide flex items-center gap-1.5">
            <BarChart3 size={13} className="text-[#FFCD00]" /> Weekly Demand by Equipment Type
          </p>

          {/* Legend */}
          <div className="flex flex-wrap gap-3">
            {TYPES.map((t, i) => (
              <div key={t} className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-sm" style={{ background: COLORS[i] }} />
                <span className="text-3xs text-zinc-400 font-mono">{t}</span>
              </div>
            ))}
          </div>

          {/* Grouped bar chart — weeks on x-axis */}
          <div className="space-y-3">
            {weeks.map((weekLabel, wi) => (
              <div key={weekLabel} className="space-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-3xs text-zinc-500 font-mono w-28 shrink-0">{weekLabel}</p>
                  <p className="text-3xs text-zinc-600 font-mono">Total: <span className="text-[#FFCD00] font-bold">{totalByWeek[wi]?.total.toFixed(1)}</span></p>
                </div>
                <div className="flex gap-1 items-end h-10">
                  {predictions.map((p, pi) => {
                    const demand = p.data[wi]?.demand || 0
                    const pct = Math.max((demand / maxDemand) * 100, 4)
                    return (
                      <div key={p.type} className="flex-1 flex flex-col items-center gap-0.5 group relative h-full justify-end">
                        <div
                          style={{ height: `${pct}%`, background: COLORS[pi] + 'cc' }}
                          className="w-full rounded-t transition-all duration-300 hover:brightness-125 cursor-pointer"
                        />
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-zinc-800 border border-zinc-700 text-3xs px-1.5 py-0.5 rounded whitespace-nowrap font-mono z-10 pointer-events-none">
                          {p.type}: {demand.toFixed(1)}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Table */}
      {predictions.length > 0 && (
        <div className="bg-zinc-900/40 border border-zinc-800 rounded overflow-hidden">
          <div className="px-5 py-3 bg-zinc-950/60 border-b border-zinc-900">
            <p className="text-2xs font-bold text-white uppercase tracking-wide">Demand Forecast Detail Table</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-2xs font-mono">
              <thead>
                <tr className="border-b border-zinc-900 text-3xs text-zinc-600 uppercase">
                  <th className="px-4 py-2.5">Equipment Type</th>
                  {weeks.map(w => <th key={w} className="px-4 py-2.5">{w}</th>)}
                  <th className="px-4 py-2.5">Total</th>
                  <th className="px-4 py-2.5">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {predictions.map((p, pi) => {
                  const total = p.data.reduce((a, d) => a + d.demand, 0)
                  const first = p.data[0]?.demand || 0
                  const last = p.data[p.data.length - 1]?.demand || 0
                  const trend = last > first ? '↑ Rising' : last < first ? '↓ Declining' : '→ Stable'
                  const trendColor = last > first ? 'text-emerald-400' : last < first ? 'text-red-400' : 'text-zinc-400'
                  return (
                    <tr key={p.type} className="hover:bg-zinc-900/30">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 rounded-sm" style={{ background: COLORS[pi] }} />
                          <span className="text-white font-bold">{p.type}</span>
                        </div>
                      </td>
                      {p.data.map((d, i) => (
                        <td key={i} className="px-4 py-2.5">
                          <span className={d.demand > maxDemand * 0.7 ? 'text-[#FFCD00] font-bold' : 'text-zinc-300'}>
                            {d.demand.toFixed(1)}
                          </span>
                        </td>
                      ))}
                      <td className="px-4 py-2.5 font-bold text-[#FFCD00]">{total.toFixed(1)}</td>
                      <td className={`px-4 py-2.5 font-bold text-3xs ${trendColor}`}>{trend}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {loading && (
        <div className="text-center py-12">
          <Loader2 size={24} className="animate-spin mx-auto text-[#FFCD00] mb-3" />
          <p className="text-2xs text-zinc-500">Calling XGBoost demand model for {TYPES.length} equipment types × {weeksAhead} weeks...</p>
        </div>
      )}

      {/* Fleet inventory summary */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded p-5 space-y-3">
        <p className="text-2xs font-bold text-white uppercase tracking-wide">Current Inventory vs Forecast Demand</p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {TYPES.map((type, i) => {
            const available = equipment.filter(e => e.type === type && e.status === 'Available').length
            const total = equipment.filter(e => e.type === type).length
            const maxWeekDemand = predictions.find(p => p.type === type)?.data.reduce((mx, d) => Math.max(mx, d.demand), 0) || 0
            const needMore = maxWeekDemand > total
            return (
              <div key={type} className={`p-3 bg-zinc-950/60 rounded border ${needMore ? 'border-red-900/40' : 'border-zinc-900'}`}>
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="h-2 w-2 rounded-sm" style={{ background: COLORS[i] }} />
                  <p className="text-3xs font-bold text-zinc-300">{type}</p>
                </div>
                <p className="text-3xs text-zinc-600">In Fleet: <span className="text-zinc-300 font-bold">{total}</span></p>
                <p className="text-3xs text-zinc-600">Available: <span className="text-emerald-400 font-bold">{available}</span></p>
                <p className="text-3xs text-zinc-600">Peak Demand: <span className={`font-bold ${needMore ? 'text-red-400' : 'text-[#FFCD00]'}`}>{maxWeekDemand.toFixed(1)}</span></p>
                {needMore && <p className="text-4xs text-red-400 mt-1">⚠ Demand exceeds inventory</p>}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
