'use client'
import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { RefreshCw, Shield } from 'lucide-react'

export default function MyRentalsPage() {
  const { rentals, trustScore, currentUser, returnEquipment, refreshData } = useApp()
  const [returnModal, setReturnModal] = useState(null)
  const [damage, setDamage] = useState('none')
  const [returning, setReturning] = useState(false)
  const [error, setError] = useState('')

  // Only show this consumer's rentals
  const myRentals = rentals.filter(r =>
    !currentUser || currentUser.role !== 'consumer' || r.consumerId === currentUser.id || r.consumer_id === currentUser.id
  )

  const statusStyle = (s) => {
    if (s === 'In-Use' || s === 'Approved' || s === 'approved') return 'bg-[#FFCD00]/10 text-[#FFCD00] border-[#FFCD00]/20'
    if (s === 'Returned' || s === 'returned') return 'bg-emerald-900/30 text-emerald-400 border-emerald-800/30'
    if (s === 'Pending' || s === 'pending') return 'bg-sky-900/30 text-sky-400 border-sky-800/30'
    return 'bg-zinc-800 text-zinc-400 border-zinc-700'
  }

  const handleReturn = async () => {
    if (!returnModal) return
    setReturning(true)
    setError('')
    try {
      await returnEquipment(returnModal.id, damage)
      setReturnModal(null)
      setDamage('none')
    } catch (err) {
      setError(err.message || 'Return failed.')
    } finally {
      setReturning(false)
    }
  }

  const activeCount = myRentals.filter(r => ['In-Use', 'Approved', 'approved', 'in_use'].includes(r.status)).length

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-sm font-bold text-white">My Active Rentals</h2>
          <p className="text-2xs text-zinc-500 mt-0.5">
            {currentUser?.name || currentUser?.company || 'Consumer'} — rental history and active equipment deployments
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={refreshData} className="p-1.5 text-zinc-500 hover:text-white border border-zinc-800 rounded bg-zinc-900 transition-all">
            <RefreshCw size={12} />
          </button>
          <div className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded font-mono">
            <div className="text-right">
              <p className="text-4xs text-zinc-600 uppercase">Trust Score</p>
              <p className="text-lg font-black text-emerald-400">{trustScore}<span className="text-xs text-zinc-500">/100</span></p>
            </div>
            <div className={`h-10 w-10 rounded-full border-2 flex items-center justify-center ${trustScore >= 80 ? 'border-emerald-500/30' : trustScore >= 60 ? 'border-yellow-500/30' : 'border-red-500/30'}`}>
              <span className={`text-xs font-black ${trustScore >= 80 ? 'text-emerald-400' : trustScore >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                {trustScore >= 80 ? 'A' : trustScore >= 60 ? 'B' : 'C'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Trust Score Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-zinc-900/40 border border-zinc-800 rounded p-4 flex items-center gap-3">
          <Shield size={20} className={trustScore >= 80 ? 'text-emerald-400' : 'text-yellow-400'} />
          <div>
            <p className="text-3xs text-zinc-500 uppercase">Reliability Rating</p>
            <p className={`text-sm font-bold ${trustScore >= 80 ? 'text-emerald-400' : trustScore >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
              {trustScore >= 80 ? 'HIGH' : trustScore >= 60 ? 'MODERATE' : 'LOW'}
            </p>
          </div>
        </div>
        <div className="bg-zinc-900/40 border border-zinc-800 rounded p-4">
          <p className="text-3xs text-zinc-500 uppercase">Active Equipment</p>
          <p className="text-xl font-black text-[#FFCD00] mt-1">{activeCount}</p>
        </div>
        <div className="bg-zinc-900/40 border border-zinc-800 rounded p-4">
          <p className="text-3xs text-zinc-500 uppercase">Total Spend</p>
          <p className="text-xl font-black text-sky-400 mt-1">${myRentals.reduce((a, r) => a + (r.totalCost || 0), 0).toLocaleString()}</p>
        </div>
      </div>

      <div className="bg-zinc-900/40 border border-zinc-800 rounded overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-2xs font-mono">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-600 text-3xs uppercase tracking-wider">
                <th className="px-4 py-3">Rental ID</th>
                <th className="px-4 py-3">Equipment</th>
                <th className="px-4 py-3">Site</th>
                <th className="px-4 py-3">Start</th>
                <th className="px-4 py-3">End</th>
                <th className="px-4 py-3">Rate/day</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Penalty</th>
                <th className="px-4 py-3">Trust Δ</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 text-zinc-300">
              {myRentals.length === 0 ? (
                <tr><td colSpan={11} className="text-center py-8 text-zinc-600 text-3xs">No rentals yet. Browse the catalog to book equipment.</td></tr>
              ) : myRentals.map(r => (
                <tr key={r.id} className="hover:bg-zinc-900/30 transition-all">
                  <td className="px-4 py-2.5 text-[#FFCD00] font-bold">{r.id}</td>
                  <td className="px-4 py-2.5">{r.equipmentId || r.equipment_id}</td>
                  <td className="px-4 py-2.5">{r.siteId || r.site_id}</td>
                  <td className="px-4 py-2.5">{r.startDate || r.start_date}</td>
                  <td className="px-4 py-2.5">{r.endDate || r.end_date}</td>
                  <td className="px-4 py-2.5">${r.dailyRate || r.daily_rate}</td>
                  <td className="px-4 py-2.5">${(r.totalCost || r.total_cost || 0).toLocaleString()}</td>
                  <td className="px-4 py-2.5 text-red-400">
                    {(r.penaltyPaid || r.penalty_paid || 0) > 0 ? `$${r.penaltyPaid || r.penalty_paid}` : '—'}
                  </td>
                  <td className={`px-4 py-2.5 font-bold ${(r.trustScoreImpact || r.trust_score_impact) < 0 ? 'text-red-400' : (r.trustScoreImpact || r.trust_score_impact) > 0 ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    {(r.trustScoreImpact || r.trust_score_impact || 0) === 0 ? '—' : ((r.trustScoreImpact || r.trust_score_impact) > 0 ? '+' : '') + (r.trustScoreImpact || r.trust_score_impact)}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 rounded border text-3xs font-bold uppercase ${statusStyle(r.status)}`}>{r.status}</span>
                  </td>
                  <td className="px-4 py-2.5">
                    {['Approved', 'approved', 'In-Use', 'in_use'].includes(r.status) && (
                      <button onClick={() => { setReturnModal(r); setDamage('none') }}
                        className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-3xs font-semibold rounded border border-zinc-700 transition-all">
                        Return
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ['Total Rentals', myRentals.length, 'text-zinc-300'],
          ['In Field Now', activeCount, 'text-[#FFCD00]'],
          ['Total Spend', `$${myRentals.reduce((a, r) => a + (r.totalCost || r.total_cost || 0), 0).toLocaleString()}`, 'text-sky-400'],
          ['Penalties Paid', `$${myRentals.reduce((a, r) => a + (r.penaltyPaid || r.penalty_paid || 0), 0).toLocaleString()}`, 'text-red-400'],
        ].map(([k, v, c]) => (
          <div key={k} className="bg-zinc-900/40 border border-zinc-800 rounded p-4">
            <p className="text-3xs text-zinc-500 uppercase tracking-wider">{k}</p>
            <p className={`text-xl font-black mt-1 ${c}`}>{v}</p>
          </div>
        ))}
      </div>

      {/* Return Modal */}
      {returnModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl w-full max-w-sm space-y-4">
            <h4 className="text-sm font-bold text-white">Return Equipment</h4>
            <p className="text-2xs text-zinc-400">Returning <span className="text-[#FFCD00] font-bold">{returnModal.equipmentId}</span> for rental <span className="font-mono text-zinc-300">{returnModal.id}</span></p>
            <div>
              <label className="block text-3xs text-zinc-600 uppercase mb-2">Damage Assessment</label>
              <div className="grid grid-cols-3 gap-2">
                {[['none', '✅ None'], ['minor', '⚠️ Minor'], ['major', '🚨 Major']].map(([v, l]) => (
                  <button key={v} onClick={() => setDamage(v)}
                    className={`py-2 rounded border text-3xs font-semibold transition-all ${damage === v ? 'bg-[#FFCD00] border-[#FFCD00] text-black' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            {damage !== 'none' && (
              <div className="p-2 bg-red-950/20 border border-red-900/30 rounded text-3xs text-red-400">
                Penalty: {damage === 'minor' ? '$1,500 + Trust Score -10' : '$5,000 + Trust Score -25'}
              </div>
            )}
            {error && <div className="p-2 bg-red-950/20 border border-red-900/30 rounded text-3xs text-red-400">{error}</div>}
            <div className="flex gap-2">
              <button onClick={() => setReturnModal(null)} className="flex-1 py-2 bg-zinc-800 text-zinc-300 text-2xs font-semibold rounded border border-zinc-700">Cancel</button>
              <button onClick={handleReturn} disabled={returning}
                className="flex-1 py-2 bg-[#FFCD00] hover:bg-[#E5A900] text-black text-2xs font-bold rounded disabled:opacity-60">
                {returning ? 'Processing...' : 'Confirm Return'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
