'use client'
import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { CheckCircle, XCircle, Loader2, RefreshCw, AlertTriangle } from 'lucide-react'

export default function RentalsPage() {
  const { rentals, approveBooking, declineBooking, returnEquipment, refreshData } = useApp()
  const [loadingId, setLoadingId] = useState(null)
  const [returnModal, setReturnModal] = useState(null)
  const [damage, setDamage] = useState('none')
  const [error, setError] = useState('')

  const pending = rentals.filter(r => ['Pending', 'pending'].includes(r.status))
  const active = rentals.filter(r => ['Approved', 'approved', 'In-Use', 'in_use'].includes(r.status))
  const history = rentals.filter(r => ['Returned', 'returned', 'Declined', 'declined'].includes(r.status))

  const withLoading = async (id, fn) => {
    setLoadingId(id)
    setError('')
    try { await fn() }
    catch (err) { setError(err.message || 'Operation failed') }
    finally { setLoadingId(null) }
  }

  const doReturn = async () => {
    if (!returnModal) return
    await withLoading(returnModal.id, () => returnEquipment(returnModal.id, damage))
    setReturnModal(null)
    setDamage('none')
  }

  const Section = ({ title, badge, children }) => (
    <div className="bg-zinc-900/40 border border-zinc-800 rounded overflow-hidden">
      <div className="px-5 py-3 bg-zinc-950/60 border-b border-zinc-900 flex items-center justify-between">
        <p className="text-2xs font-bold text-white uppercase tracking-wide">{title}</p>
        {badge > 0 && <span className="px-2 py-0.5 bg-[#FFCD00]/10 border border-[#FFCD00]/20 text-[#FFCD00] text-3xs font-bold rounded-full">{badge}</span>}
      </div>
      <div className="p-5">{children}</div>
    </div>
  )

  const statusColor = (s) => {
    if (['Approved', 'approved', 'In-Use'].includes(s)) return 'text-[#FFCD00]'
    if (['Returned', 'returned'].includes(s)) return 'text-emerald-400'
    if (['Declined', 'declined'].includes(s)) return 'text-red-400'
    return 'text-sky-400'
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-white">Rental Operations</h2>
          <p className="text-2xs text-zinc-500 mt-0.5">Approve requests, manage active deployments, and process returns with penalty engine</p>
        </div>
        <button onClick={refreshData} className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white text-3xs rounded transition-all">
          <RefreshCw size={11} />Refresh
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-950/20 border border-red-900/30 rounded text-red-400 text-2xs flex items-center gap-2">
          <AlertTriangle size={13} />{error}
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          ['Pending Approvals', pending.length, 'text-sky-400'],
          ['Active Deployments', active.length, 'text-[#FFCD00]'],
          ['Total Revenue', `$${rentals.reduce((a, r) => a + (r.totalCost || r.total_cost || 0), 0).toLocaleString()}`, 'text-emerald-400'],
        ].map(([k, v, c]) => (
          <div key={k} className="bg-zinc-900/40 border border-zinc-800 rounded p-4">
            <p className="text-3xs text-zinc-500 uppercase tracking-wider">{k}</p>
            <p className={`text-2xl font-black mt-1 ${c}`}>{v}</p>
          </div>
        ))}
      </div>

      {/* Pending Approvals */}
      <Section title="Pending Approvals" badge={pending.length}>
        {pending.length === 0 ? (
          <p className="text-3xs text-zinc-600 text-center py-6">No pending requests. Consumers can submit bookings from the Equipment Catalog.</p>
        ) : (
          <div className="space-y-3">
            {pending.map(r => (
              <div key={r.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-zinc-950/60 border border-zinc-900 rounded hover:border-zinc-800 transition-all">
                <div className="space-y-1.5 font-mono text-2xs flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 bg-[#FFCD00]/10 text-[#FFCD00] text-3xs font-bold rounded">{r.id}</span>
                    <span className="text-white font-bold">{r.consumerName || r.consumer_name || 'Consumer'}</span>
                    <span className="text-3xs text-sky-400 border border-sky-900/30 bg-sky-950/20 px-1.5 py-0.5 rounded">PENDING</span>
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-0.5 text-zinc-500">
                    <span>Asset: <b className="text-zinc-300">{r.equipmentId || r.equipment_id}</b></span>
                    <span>Site: <b className="text-zinc-300">{r.siteId || r.site_id}</b></span>
                    <span>Duration: <b className="text-zinc-300">{r.startDate || r.start_date} → {r.endDate || r.end_date}</b></span>
                    <span>Rate: <b className="text-[#FFCD00]">${r.dailyRate || r.daily_rate}/day</b></span>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right font-mono">
                    <p className="text-4xs text-zinc-600">Est. Revenue</p>
                    <p className="text-sm font-black text-[#FFCD00]">${(r.totalCost || r.total_cost || 0).toLocaleString()}</p>
                  </div>
                  <button onClick={() => withLoading(r.id, () => approveBooking(r.id))} disabled={loadingId === r.id}
                    className="p-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded transition-all disabled:opacity-50" title="Approve">
                    {loadingId === r.id ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle size={15} />}
                  </button>
                  <button onClick={() => withLoading(r.id + 'd', () => declineBooking(r.id))} disabled={loadingId === r.id + 'd'}
                    className="p-2.5 bg-red-700 hover:bg-red-600 text-white rounded transition-all disabled:opacity-50" title="Decline">
                    {loadingId === r.id + 'd' ? <Loader2 size={15} className="animate-spin" /> : <XCircle size={15} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Active Field Deployments */}
      <Section title="Active Field Deployments" badge={active.length}>
        {active.length === 0 ? (
          <p className="text-3xs text-zinc-600 text-center py-6">No equipment currently deployed.</p>
        ) : (
          <div className="space-y-3">
            {active.map(r => (
              <div key={r.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-zinc-950/60 border border-zinc-900 rounded hover:border-zinc-800 font-mono text-2xs transition-all">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="h-2 w-2 bg-[#FFCD00] rounded-full animate-pulse" />
                    <span className="text-white font-bold">{r.equipmentId || r.equipment_id}</span>
                    <span className="text-zinc-500">→ {r.siteId || r.site_id}</span>
                    <span className="text-3xs text-[#FFCD00] border border-[#FFCD00]/20 bg-[#FFCD00]/5 px-1.5 py-0.5 rounded">IN-USE</span>
                  </div>
                  <div className="text-zinc-500">
                    Client: <span className="text-zinc-300">{r.consumerName || r.consumer_name}</span>
                    {' · '}Due: <span className="text-zinc-300">{r.endDate || r.end_date}</span>
                    {' · '}Revenue: <span className="text-[#FFCD00]">${(r.totalCost || r.total_cost || 0).toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0 flex-wrap">
                  <button onClick={() => { setReturnModal(r); setDamage('none') }}
                    className="px-3 py-1.5 bg-emerald-900/30 hover:bg-emerald-900/50 border border-emerald-800/30 text-emerald-400 text-3xs font-bold rounded transition-all">
                    ✅ Process Return
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Returns Log */}
      <Section title={`Returns & History Log (${history.length})`} badge={0}>
        {history.length === 0 ? (
          <p className="text-3xs text-zinc-600 text-center py-6">No completed transactions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-2xs font-mono">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-600 text-3xs uppercase">
                  <th className="py-2 px-3">Rental ID</th><th className="py-2 px-3">Asset</th>
                  <th className="py-2 px-3">Client</th><th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">Revenue</th><th className="py-2 px-3">Penalty</th>
                  <th className="py-2 px-3">Trust Δ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-zinc-300">
                {history.map(r => (
                  <tr key={r.id} className="hover:bg-zinc-900/30">
                    <td className="py-2 px-3 text-[#FFCD00]">{r.id}</td>
                    <td className="py-2 px-3">{r.equipmentId || r.equipment_id}</td>
                    <td className="py-2 px-3">{r.consumerName || r.consumer_name}</td>
                    <td className={`py-2 px-3 font-bold uppercase text-3xs ${statusColor(r.status)}`}>{r.status}</td>
                    <td className="py-2 px-3">${(r.totalCost || r.total_cost || 0).toLocaleString()}</td>
                    <td className="py-2 px-3 text-red-400">{(r.penaltyPaid || r.penalty_paid || 0) > 0 ? `$${r.penaltyPaid || r.penalty_paid}` : '—'}</td>
                    <td className={`py-2 px-3 font-bold ${(r.trustScoreImpact || r.trust_score_impact) < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {(r.trustScoreImpact || r.trust_score_impact || 0) !== 0 ? ((r.trustScoreImpact || r.trust_score_impact) > 0 ? '+' : '') + (r.trustScoreImpact || r.trust_score_impact) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      {/* Return Modal with Damage Assessment */}
      {returnModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl w-full max-w-sm space-y-5">
            <div>
              <h4 className="text-sm font-bold text-white">Process Equipment Return</h4>
              <p className="text-2xs text-zinc-400 mt-1">
                Asset <span className="text-[#FFCD00] font-bold">{returnModal.equipmentId || returnModal.equipment_id}</span>
                {' '} · Rental <span className="font-mono text-zinc-300">{returnModal.id}</span>
              </p>
            </div>

            <div>
              <label className="block text-3xs text-zinc-600 uppercase mb-2">Damage Assessment</label>
              <div className="grid grid-cols-3 gap-2">
                {[['none', '✅ None', ''], ['minor', '⚠️ Minor', '$1,500 + -10 trust'], ['major', '🚨 Major', '$5,000 + -25 trust']].map(([v, l, penalty]) => (
                  <button key={v} onClick={() => setDamage(v)}
                    className={`py-2.5 px-2 rounded border text-3xs font-semibold transition-all text-center ${damage === v ? 'bg-[#FFCD00] border-[#FFCD00] text-black' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'}`}>
                    <div>{l}</div>
                    {penalty && <div className="text-4xs mt-0.5 opacity-70">{penalty}</div>}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 bg-zinc-950 border border-zinc-900 rounded text-2xs font-mono space-y-1">
              <div className="flex justify-between text-zinc-500"><span>Base Revenue</span><span>${(returnModal.totalCost || returnModal.total_cost || 0).toLocaleString()}</span></div>
              {damage !== 'none' && (
                <div className="flex justify-between text-red-400">
                  <span>Penalty</span>
                  <span>+${damage === 'minor' ? '1,500' : '5,000'}</span>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button onClick={() => setReturnModal(null)} className="flex-1 py-2 bg-zinc-800 text-zinc-300 text-2xs font-semibold rounded border border-zinc-700">Cancel</button>
              <button onClick={doReturn} disabled={loadingId === returnModal.id}
                className="flex-1 py-2 bg-[#FFCD00] hover:bg-[#E5A900] text-black text-2xs font-bold rounded disabled:opacity-60 flex items-center justify-center gap-1.5">
                {loadingId === returnModal.id ? <><Loader2 size={12} className="animate-spin" />Processing...</> : 'Confirm Return'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
