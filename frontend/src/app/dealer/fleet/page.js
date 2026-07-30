'use client'
import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { Plus, Eye, Fuel, Thermometer, XCircle } from 'lucide-react'

export default function FleetPage() {
  const { equipment } = useApp()
  const [selected, setSelected] = useState(null)
  const [showAdd, setShowAdd] = useState(false)

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-sm font-bold text-white">Fleet Inventory</h2>
          <p className="text-2xs text-zinc-500 mt-0.5">{equipment.length} assets registered � problem-statement catalog (EQX1001�EQX1007)</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFCD00] hover:bg-[#E5A900] text-black text-2xs font-bold rounded transition-all">
          <Plus size={13} /> Register Asset
        </button>
      </div>

      {/* Equipment Table */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-2xs font-mono">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-500 uppercase tracking-wider text-3xs">
                <th className="px-4 py-3 font-bold">Equipment ID</th>
                <th className="px-4 py-3 font-bold">Type</th>
                <th className="px-4 py-3 font-bold">Site ID</th>
                <th className="px-4 py-3 font-bold">Check-Out</th>
                <th className="px-4 py-3 font-bold">Check-In</th>
                <th className="px-4 py-3 font-bold">Engine hrs/day</th>
                <th className="px-4 py-3 font-bold">Idle hrs/day</th>
                <th className="px-4 py-3 font-bold">Rental Days</th>
                <th className="px-4 py-3 font-bold">Last Operator</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Fuel</th>
                <th className="px-4 py-3 font-bold">Temp</th>
                <th className="px-4 py-3 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 text-zinc-300">
              {equipment.map(eq => (
                <tr key={eq.id} className="hover:bg-zinc-900/40 transition-all">
                  <td className="px-4 py-2.5 text-[#FFCD00] font-bold">{eq.id}</td>
                  <td className="px-4 py-2.5">{eq.type}</td>
                  <td className="px-4 py-2.5">{eq.siteId === 'NULL' ? <span className="text-zinc-600">�</span> : eq.siteId}</td>
                  <td className="px-4 py-2.5">{eq.checkOutDate}</td>
                  <td className="px-4 py-2.5">{eq.checkInDate}</td>
                  <td className="px-4 py-2.5">{eq.engineHoursPerDay}</td>
                  <td className="px-4 py-2.5">{eq.idleHoursPerDay}</td>
                  <td className="px-4 py-2.5">{eq.rentalDays}</td>
                  <td className="px-4 py-2.5">{eq.lastOperatorId === 'NULL' ? <span className="text-zinc-600">�</span> : eq.lastOperatorId}</td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 rounded-full text-3xs font-bold uppercase ${eq.status==='In-Use'?'bg-[#FFCD00]/10 text-[#FFCD00]':eq.status==='Available'?'bg-emerald-500/10 text-emerald-400':'bg-zinc-800 text-zinc-400'}`}>
                      {eq.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={eq.fuelLevel < 30 ? 'text-red-400 font-bold' : ''}>{eq.fuelLevel}%</span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={eq.temperature > 100 ? 'text-red-400 font-bold animate-pulse' : ''}>{eq.temperature}�C</span>
                  </td>
                  <td className="px-4 py-2.5">
                    <button onClick={() => setSelected(eq)} className="p-1.5 text-zinc-500 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded transition-all"><Eye size={12} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspector Panel */}
      {selected && (
        <div className="bg-zinc-900/60 border border-[#FFCD00]/20 rounded p-5 space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <span className="px-2 py-0.5 bg-[#FFCD00] text-black text-3xs font-black rounded font-mono mr-2">{selected.id}</span>
              <span className="text-sm font-bold text-white">{selected.type} � Live Diagnostics</span>
              <p className="text-2xs text-zinc-500 mt-1 max-w-xl">{selected.description}</p>
            </div>
            <button onClick={() => setSelected(null)} className="text-zinc-500 hover:text-white"><XCircle size={18} /></button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-2xs font-mono">
            {[
              ['GPS Coordinates', `${selected.lat?.toFixed(4)}, ${selected.lng?.toFixed(4)}`],
              ['Daily Rate', `$${selected.dailyRate}/day`],
              ['Fuel Level', `${selected.fuelLevel}%`],
              ['Engine Temp', `${selected.temperature}�C`],
            ].map(([k, v]) => (
              <div key={k} className="p-3 bg-zinc-950/60 border border-zinc-900 rounded">
                <p className="text-4xs text-zinc-600 uppercase tracking-wider">{k}</p>
                <p className="text-white font-bold mt-1">{v}</p>
              </div>
            ))}
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-3xs text-zinc-500">
              <span className="flex items-center gap-1"><Fuel size={10} className="text-[#FFCD00]" /> Fuel Level</span>
              <span className={selected.fuelLevel < 30 ? 'text-red-400 font-bold' : 'text-zinc-300'}>{selected.fuelLevel}%</span>
            </div>
            <div className="h-1.5 bg-zinc-950 rounded-full border border-zinc-900 overflow-hidden"><div className={`h-full rounded-full ${selected.fuelLevel<30?'bg-red-500':'bg-[#FFCD00]'}`} style={{width:`${selected.fuelLevel}%`}} /></div>
            <div className="flex justify-between text-3xs text-zinc-500 mt-2">
              <span className="flex items-center gap-1"><Thermometer size={10} className="text-red-400" /> Engine Temperature</span>
              <span className={selected.temperature > 100 ? 'text-red-400 font-bold' : 'text-zinc-300'}>{selected.temperature}�C</span>
            </div>
            <div className="h-1.5 bg-zinc-950 rounded-full border border-zinc-900 overflow-hidden"><div className={`h-full rounded-full ${selected.temperature>100?'bg-red-500':'bg-emerald-500'}`} style={{width:`${Math.min((selected.temperature/120)*100,100)}%`}} /></div>
          </div>
        </div>
      )}
    </div>
  )
}
