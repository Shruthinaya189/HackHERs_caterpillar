'use client'
import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { AlertTriangle, Shield } from 'lucide-react'

export default function MaintenancePage() {
  const { equipment, triggerAnomaly, resetSimulator } = useApp()
  const [selectedEqId, setSelectedEqId] = useState(equipment[0]?.id || '')
  const [action, setAction] = useState('fuel_theft')

  const anomalyOptions = [
    { key: 'fuel_theft',     label: 'Fuel Theft',        color: 'text-red-400',    bg: 'bg-red-500/10 border-red-600/30' },
    { key: 'overheating',    label: 'Overheating',       color: 'text-red-400',    bg: 'bg-red-500/10 border-red-600/30' },
    { key: 'geofence',       label: 'Geofence Breach',   color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-600/30' },
    { key: 'excessive_idle', label: 'Excessive Idling',  color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-600/30' },
  ]

  const maintenancePredictions = [
    { id: 'EQX1001', type: 'Excavator', risk: 84, days: 3,  issue: 'Hydraulic pump seal wear',   component: 'Hydraulic System' },
    { id: 'EQX1003', type: 'Bulldozer', risk: 61, days: 8,  issue: 'Track link tension slack',    component: 'Track Assembly' },
    { id: 'EQX1006', type: 'Grader',    risk: 44, days: 14, issue: 'Coolant hose micro-crack',    component: 'Cooling System' },
    { id: 'EQX1001', type: 'Excavator', risk: 32, days: 21, issue: 'Swing gear lube depletion',   component: 'Swing Drive' },
  ]

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h2 className="text-sm font-bold text-white">Health & Anomaly Simulator</h2>
        <p className="text-2xs text-zinc-500 mt-0.5">Injection panel for real-time telemetry demos � XGBoost predictive health scores</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Simulator Panel */}
        <div className="lg:col-span-2 bg-zinc-900/40 border border-zinc-800 rounded p-5 space-y-5">
          <div className="flex items-center gap-2">
            <Shield size={14} className="text-[#FFCD00]" />
            <p className="text-2xs font-bold text-white uppercase tracking-wide">Demo Simulator Panel</p>
          </div>
          <p className="text-3xs text-zinc-500 leading-relaxed">
            Select a target machine and an anomaly type. Click Inject to push a live telemetry fault that cascades to the Dashboard anomaly feed and updates the equipment diagnostics.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-3xs font-semibold text-zinc-600 uppercase mb-1.5">1. Target Equipment</label>
              <select value={selectedEqId} onChange={e => setSelectedEqId(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-2xs rounded px-3 py-2 text-white focus:outline-none focus:border-[#FFCD00]">
                {equipment.map(e => (
                  <option key={e.id} value={e.id}>{e.id} � {e.type} ({e.status})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-3xs font-semibold text-zinc-600 uppercase mb-1.5">2. Anomaly Type</label>
              <div className="grid grid-cols-2 gap-2">
                {anomalyOptions.map(o => (
                  <button key={o.key} onClick={() => setAction(o.key)}
                    className={`py-2 px-3 border rounded text-3xs font-semibold transition-all ${action === o.key ? `${o.bg} ${o.color} font-bold` : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'}`}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={() => triggerAnomaly(selectedEqId, action)}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white text-2xs font-bold rounded transition-all flex items-center justify-center gap-2">
              <AlertTriangle size={13} /> Inject Anomaly Now
            </button>

            <button onClick={resetSimulator}
              className="w-full py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 text-3xs font-semibold rounded transition-all">
              Reset All Demo Data
            </button>
          </div>
        </div>

        {/* Maintenance Table */}
        <div className="lg:col-span-3 bg-zinc-900/40 border border-zinc-800 rounded overflow-hidden">
          <div className="px-5 py-3 bg-zinc-950/60 border-b border-zinc-900">
            <p className="text-2xs font-bold text-white uppercase tracking-wide">XGBoost Predictive Maintenance Queue</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-2xs font-mono">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-600 text-3xs uppercase">
                  <th className="px-4 py-2.5 font-bold">Asset</th>
                  <th className="px-4 py-2.5 font-bold">Component</th>
                  <th className="px-4 py-2.5 font-bold">Issue</th>
                  <th className="px-4 py-2.5 font-bold">Risk</th>
                  <th className="px-4 py-2.5 font-bold">Est. Days</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-zinc-300">
                {maintenancePredictions.map((p, i) => (
                  <tr key={i} className="hover:bg-zinc-900/30">
                    <td className="px-4 py-2.5 text-[#FFCD00] font-bold">{p.id}</td>
                    <td className="px-4 py-2.5 text-zinc-400">{p.component}</td>
                    <td className="px-4 py-2.5 text-zinc-400">{p.issue}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                          <div className={`h-full rounded-full ${p.risk>70?'bg-red-500':p.risk>45?'bg-yellow-500':'bg-emerald-500'}`} style={{width:`${p.risk}%`}} />
                        </div>
                        <span className={`font-bold ${p.risk>70?'text-red-400':p.risk>45?'text-yellow-400':'text-emerald-400'}`}>{p.risk}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5">{p.days}d</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Fleet telemetry grid */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded p-5 space-y-3">
        <p className="text-2xs font-bold text-white uppercase tracking-wide">Real-Time Fleet Diagnostics Snapshot</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {equipment.filter(e => e.status === 'In-Use').map(eq => (
            <div key={eq.id} className="p-3 bg-zinc-950/60 border border-zinc-900 rounded space-y-2 font-mono text-2xs">
              <div className="flex justify-between items-center">
                <span className="text-[#FFCD00] font-bold">{eq.id}</span>
                <span className="text-4xs text-zinc-600">{eq.type}</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-3xs text-zinc-500">
                  <span>Fuel</span>
                  <span className={eq.fuelLevel < 30 ? 'text-red-400 font-bold' : 'text-zinc-300'}>{eq.fuelLevel}%</span>
                </div>
                <div className="h-1 bg-zinc-900 rounded-full border border-zinc-800 overflow-hidden">
                  <div className={`h-full rounded-full ${eq.fuelLevel<30?'bg-red-500':'bg-[#FFCD00]'}`} style={{width:`${eq.fuelLevel}%`}} />
                </div>
                <div className="flex justify-between text-3xs text-zinc-500">
                  <span>Temp</span>
                  <span className={eq.temperature > 100 ? 'text-red-400 font-bold animate-pulse' : 'text-zinc-300'}>{eq.temperature}�C</span>
                </div>
                <div className="h-1 bg-zinc-900 rounded-full border border-zinc-800 overflow-hidden">
                  <div className={`h-full rounded-full ${eq.temperature>100?'bg-red-500':'bg-emerald-500'}`} style={{width:`${Math.min((eq.temperature/120)*100,100)}%`}} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
