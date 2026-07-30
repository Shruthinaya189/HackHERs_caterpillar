'use client'
import { useApp } from '../../context/AppContext'

export default function MyRentalsPage() {
  const { rentals, trustScore } = useApp()
  const myRentals = rentals

  const statusStyle = (s) => {
    if (s === 'In-Use' || s === 'Approved') return 'bg-[#FFCD00]/10 text-[#FFCD00] border-[#FFCD00]/20'
    if (s === 'Returned') return 'bg-emerald-900/30 text-emerald-400 border-emerald-800/30'
    if (s === 'Pending') return 'bg-sky-900/30 text-sky-400 border-sky-800/30'
    return 'bg-zinc-800 text-zinc-400 border-zinc-700'
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-sm font-bold text-white">My Active Rentals</h2>
          <p className="text-2xs text-zinc-500 mt-0.5">Rental history and active deployment overview for Metro Grading Inc</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded font-mono">
          <div className="text-right">
            <p className="text-4xs text-zinc-600 uppercase">Contractor Trust Score</p>
            <p className="text-lg font-black text-emerald-400">{trustScore}<span className="text-xs text-zinc-500">/100</span></p>
          </div>
          <div className="h-10 w-10 rounded-full border-2 border-emerald-500/30 flex items-center justify-center">
            <span className="text-xs font-black text-emerald-400">{trustScore >= 80 ? 'A' : trustScore >= 60 ? 'B' : 'C'}</span>
          </div>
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
                <th className="px-4 py-3">Total Cost</th>
                <th className="px-4 py-3">Penalty</th>
                <th className="px-4 py-3">Trust ?</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 text-zinc-300">
              {myRentals.length === 0 ? (
                <tr><td colSpan={10} className="text-center py-8 text-zinc-600 text-3xs">No rentals found. Browse the catalog to book equipment.</td></tr>
              ) : myRentals.map(r => (
                <tr key={r.id} className="hover:bg-zinc-900/30 transition-all">
                  <td className="px-4 py-2.5 text-[#FFCD00] font-bold">{r.id}</td>
                  <td className="px-4 py-2.5">{r.equipmentId}</td>
                  <td className="px-4 py-2.5">{r.siteId}</td>
                  <td className="px-4 py-2.5">{r.startDate}</td>
                  <td className="px-4 py-2.5">{r.endDate}</td>
                  <td className="px-4 py-2.5">${r.dailyRate}</td>
                  <td className="px-4 py-2.5">${r.totalCost}</td>
                  <td className="px-4 py-2.5 text-red-400">{r.penaltyPaid > 0 ? `$${r.penaltyPaid}` : '�'}</td>
                  <td className={`px-4 py-2.5 font-bold ${r.trustScoreImpact < 0 ? 'text-red-400' : r.trustScoreImpact > 0 ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    {r.trustScoreImpact === 0 ? '�' : (r.trustScoreImpact > 0 ? '+' : '') + r.trustScoreImpact}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 rounded border text-3xs font-bold uppercase ${statusStyle(r.status)}`}>{r.status}</span>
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
          ['In Field Now', myRentals.filter(r=>r.status==='In-Use'||r.status==='Approved').length, 'text-[#FFCD00]'],
          ['Total Spend', `$${myRentals.reduce((a,r)=>a+r.totalCost,0).toLocaleString()}`, 'text-sky-400'],
          ['Penalties Paid', `$${myRentals.reduce((a,r)=>a+r.penaltyPaid,0).toLocaleString()}`, 'text-red-400'],
        ].map(([k, v, c]) => (
          <div key={k} className="bg-zinc-900/40 border border-zinc-800 rounded p-4">
            <p className="text-3xs text-zinc-500 uppercase tracking-wider">{k}</p>
            <p className={`text-xl font-black mt-1 ${c}`}>{v}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
