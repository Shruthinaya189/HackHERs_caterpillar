'use client'

import { useApp } from '../../context/AppContext'
import { AlertTriangle, Gauge, Layers, FileText, Wrench } from 'lucide-react'

export default function DealerDashboard() {
  const { equipment, rentals, alerts } = useApp()
  const totalFleet = equipment.length
  const active = equipment.filter(e => e.status === 'In-Use').length
  const available = equipment.filter(e => e.status === 'Available').length
  const utilization = ((active / totalFleet) * 100).toFixed(1)
  const pendingCount = rentals.filter(r => r.status === 'Pending').length
  const dangerAlerts = alerts.filter(a => a.severity === 'danger')
  const warningAlerts = alerts.filter(a => a.severity === 'warning')

  const kpis = [
    { label: 'Fleet Utilization', value: `${utilization}%`, sub: `${active} of ${totalFleet} deployed`, color: 'text-[#FFCD00]', Icon: Gauge },
    { label: 'Available Units', value: available, sub: 'Ready for dispatch', color: 'text-emerald-400', Icon: Layers },
    { label: 'Pending Approvals', value: pendingCount, sub: 'Awaiting dealer action', color: 'text-sky-400', Icon: FileText },
    { label: 'Critical Alerts', value: dangerAlerts.length, sub: `${warningAlerts.length} warnings`, color: 'text-red-400', Icon: AlertTriangle },
  ]

  const maintenancePredictions = [
    { id: 'EQX1001', type: 'Excavator', risk: '84%', days: 3,  issue: 'Hydraulic pump seal wear' },
    { id: 'EQX1003', type: 'Bulldozer', risk: '61%', days: 8,  issue: 'Track link tension slack' },
    { id: 'EQX1006', type: 'Grader',    risk: '44%', days: 14, issue: 'Coolant hose micro-crack' },
  ]

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h2 className="text-sm font-bold text-white tracking-wide">Overview Dashboard</h2>
        <p className="text-xs text-zinc-500 mt-0.5">Real-time fleet operations summary — Caterpillar West Logistics</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map(({ label, value, sub, color, Icon }) => (
          <div key={label} className="bg-zinc-900/50 border border-zinc-800 rounded p-4 flex items-start space-x-3">
            <div className={`p-1.5 rounded bg-zinc-950 ${color}`}><Icon size={14} /></div>
            <div>
              <p className="text-xs text-zinc-500 font-semibold">{label}</p>
              <p className={`text-2xl font-black mt-0.5 ${color}`}>{value}</p>
              <p className="text-xs text-zinc-600 mt-0.5">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-zinc-900/40 border border-zinc-800 rounded p-5 space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-wide">Engine Hours vs Idle Hours / Asset</p>
              <p className="text-xs text-zinc-500 mt-0.5">Problem-statement records EQX1001-EQX1007</p>
            </div>
            <div className="flex items-center space-x-3 text-xs">
              <span className="flex items-center gap-1"><span className="h-2 w-2 bg-[#FFCD00] rounded-sm inline-block"></span><span className="text-zinc-400">Engine</span></span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 bg-zinc-700 rounded-sm inline-block"></span><span className="text-zinc-500">Idle</span></span>
            </div>
          </div>
          <div className="h-44 flex items-end justify-around px-2 gap-1 bg-zinc-950/60 rounded border border-zinc-900 relative pt-6">
            <span className="absolute top-1.5 left-3 text-xs font-mono text-zinc-600 uppercase">hrs/day</span>
            {equipment.map(eq => {
              const maxV = 15
              const runH = Math.max((eq.engineHoursPerDay / maxV) * 100, 3)
              const idleH = Math.max((eq.idleHoursPerDay / maxV) * 100, 3)
              return (
                <div key={eq.id} className="flex flex-col items-center flex-1 h-full justify-end pb-5 group relative">
                  <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-zinc-800 border border-zinc-700 text-xs p-1.5 rounded z-10 whitespace-nowrap pointer-events-none">
                    {eq.id}: {eq.engineHoursPerDay}h engine / {eq.idleHoursPerDay}h idle
                  </div>
                  <div className="flex items-end space-x-0.5 h-full">
                    <div style={{ height: `${runH}%` }} className="w-3 bg-[#FFCD00] rounded-t hover:brightness-110 transition-all cursor-pointer" />
                    <div style={{ height: `${idleH}%` }} className="w-3 bg-zinc-700 rounded-t hover:bg-zinc-600 transition-all cursor-pointer" />
                  </div>
                  <span className="text-xs text-zinc-600 mt-1.5 font-mono">{eq.id.replace('EQX','')}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="bg-zinc-900/40 border border-zinc-800 rounded p-5 space-y-3">
          <p className="text-xs font-bold text-white uppercase tracking-wide flex items-center gap-1.5">
            <Wrench size={12} className="text-[#FFCD00]" /> XGBoost Maintenance Risk
          </p>
          <div className="space-y-2">
            {maintenancePredictions.map(p => (
              <div key={p.id} className="p-3 bg-zinc-950/60 border border-zinc-900 rounded flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white font-mono">{p.id} <span className="text-xs text-zinc-600">({p.type})</span></p>
                  <p className="text-xs text-zinc-500 mt-0.5">{p.issue}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-red-400 font-mono">{p.risk}</p>
                  <p className="text-xs text-zinc-600">{p.days}d est.</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-zinc-900/40 border border-zinc-800 rounded p-5 space-y-3">
        <p className="text-xs font-bold text-white uppercase tracking-wide flex items-center gap-1.5">
          <AlertTriangle size={12} className="text-red-400" /> Live Anomaly Feed
        </p>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {alerts.length === 0 ? (
            <p className="text-xs text-zinc-600 py-4 text-center">No anomalies. Go to Health and Simulator to inject one.</p>
          ) : alerts.slice(0, 8).map(alert => (
            <div key={alert.id} className={`flex items-start gap-3 p-3 rounded border text-xs ${alert.severity === 'danger' ? 'bg-red-950/20 border-red-900/30' : 'bg-yellow-950/20 border-yellow-900/30'}`}>
              <AlertTriangle size={12} className={`mt-0.5 shrink-0 ${alert.severity === 'danger' ? 'text-red-500' : 'text-[#FFCD00]'}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-bold uppercase text-xs tracking-wider ${alert.severity === 'danger' ? 'text-red-400' : 'text-yellow-400'}`}>{alert.type}</span>
                  <span className="text-xs text-zinc-600 font-mono shrink-0">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="text-zinc-500 mt-0.5 font-mono text-xs leading-relaxed">{alert.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}