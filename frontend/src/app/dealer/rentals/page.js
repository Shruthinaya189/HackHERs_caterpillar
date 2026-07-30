'use client'
import { useApp } from '../../context/AppContext'
import { CheckCircle, XCircle } from 'lucide-react'

export default function RentalsPage() {
  const { rentals, approveBooking, declineBooking, returnEquipment } = useApp()
  const pending = rentals.filter(r => r.status === 'Pending')
  const active  = rentals.filter(r => r.status === 'Approved' || r.status === 'In-Use')
  const history = rentals.filter(r => r.status === 'Returned')

  const Section = ({ title, children }) => (
    <div className="bg-zinc-900/40 border border-zinc-800 rounded overflow-hidden">
      <div className="px-5 py-3 bg-zinc-950/60 border-b border-zinc-900">
        <p className="text-2xs font-bold text-white uppercase tracking-wide">{title}</p>
      </div>
      <div className="p-5">{children}</div>
    </div>
  )

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h2 className="text-sm font-bold text-white">Rental Operations</h2>
        <p className="text-2xs text-zinc-500 mt-0.5">Manage booking approvals, active deployments, and return logistics</p>
      </div>

      <Section title={`Pending Approvals (${pending.length})`}>
        {pending.length === 0 ? (
          <p className="text-3xs text-zinc-600 text-center py-6">No pending requests. Submit a booking from the Consumer Portal.</p>
        ) : (
          <div className="space-y-3">
            {pending.map(r => (
              <div key={r.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-zinc-950/60 border border-zinc-900 rounded">
                <div className="space-y-1 font-mono text-2xs">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-yellow-500/10 text-[#FFCD00] text-3xs font-bold rounded">{r.id}</span>
                    <span className="text-white font-bold">{r.consumerName}</span>
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-0.5 text-zinc-500">
                    <span>Asset: <b className="text-zinc-300">{r.equipmentId}</b></span>
                    <span>Site: <b className="text-zinc-300">{r.siteId}</b></span>
                    <span>Duration: <b className="text-zinc-300">{r.startDate} ? {r.endDate}</b></span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right font-mono">
                    <p className="text-4xs text-zinc-600">Est. Revenue</p>
                    <p className="text-sm font-black text-[#FFCD00]">${r.totalCost}</p>
                  </div>
                  <button onClick={() => approveBooking(r.id)} className="p-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded transition-all" title="Approve"><CheckCircle size={15} /></button>
                  <button onClick={() => declineBooking(r.id)} className="p-2 bg-red-700 hover:bg-red-600 text-white rounded transition-all" title="Decline"><XCircle size={15} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title={`Active Field Deployments (${active.length})`}>
        {active.length === 0 ? (
          <p className="text-3xs text-zinc-600 text-center py-6">No equipment currently deployed.</p>
        ) : (
          <div className="space-y-3">
            {active.map(r => (
              <div key={r.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-zinc-950/60 border border-zinc-900 rounded font-mono text-2xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 bg-[#FFCD00] rounded-full animate-pulse"></span>
                    <span className="text-white font-bold">{r.equipmentId}</span>
                    <span className="text-zinc-600">? {r.siteId}</span>
                  </div>
                  <div className="text-zinc-500">Rented by: <span className="text-zinc-300">{r.consumerName}</span> � Due: <span className="text-zinc-300">{r.endDate}</span></div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => returnEquipment(r.id, 'none')} className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-emerald-400 text-3xs font-bold rounded transition-all">Return � No Damage</button>
                  <button onClick={() => returnEquipment(r.id, 'minor')} className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-yellow-500 text-3xs font-bold rounded transition-all">Return � Minor Damage</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title={`Returns Log (${history.length})`}>
        {history.length === 0 ? (
          <p className="text-3xs text-zinc-600 text-center py-6">No completed returns yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-2xs font-mono">
              <thead><tr className="border-b border-zinc-800 text-zinc-600 text-3xs uppercase">
                <th className="py-2 px-3">Rental ID</th><th className="py-2 px-3">Asset</th>
                <th className="py-2 px-3">Client</th><th className="py-2 px-3">Returned</th>
                <th className="py-2 px-3">Revenue</th><th className="py-2 px-3">Penalty</th>
                <th className="py-2 px-3">Trust ?</th>
              </tr></thead>
              <tbody className="divide-y divide-zinc-900 text-zinc-300">
                {history.map(r => (
                  <tr key={r.id} className="hover:bg-zinc-900/30">
                    <td className="py-2 px-3 text-[#FFCD00]">{r.id}</td>
                    <td className="py-2 px-3">{r.equipmentId}</td>
                    <td className="py-2 px-3">{r.consumerName}</td>
                    <td className="py-2 px-3">{r.actualEndDate}</td>
                    <td className="py-2 px-3">${r.totalCost}</td>
                    <td className="py-2 px-3 text-red-400">${r.penaltyPaid}</td>
                    <td className={`py-2 px-3 font-bold ${r.trustScoreImpact < 0 ? 'text-red-400' : 'text-emerald-400'}`}>{r.trustScoreImpact > 0 ? '+' : ''}{r.trustScoreImpact}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </div>
  )
}
