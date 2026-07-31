'use client'
import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { Plus, Eye, Fuel, Thermometer, XCircle, RefreshCw, Shield } from 'lucide-react'
import { equipmentApi } from '../../../services/api'

export default function FleetPage() {
  const { equipment, refreshData } = useApp()
  const [selected, setSelected] = useState(null)
  const [showAdd, setShowAdd] = useState(false)
  const [addForm, setAddForm] = useState({ id: '', type: 'Excavator', capacity_tons: 25, daily_rate: 450, description: '', status: 'Available' })
  const [addLoading, setAddLoading] = useState(false)
  const [addError, setAddError] = useState('')
  const [filter, setFilter] = useState('All')

  const filtered = equipment.filter(eq => filter === 'All' || eq.type === filter)

  const handleAddEquipment = async () => {
    setAddLoading(true)
    setAddError('')
    try {
      await equipmentApi.create({
        id: addForm.id,
        type: addForm.type,
        capacity_tons: parseFloat(addForm.capacity_tons),
        daily_rate: parseFloat(addForm.daily_rate),
        description: addForm.description,
        status: 'Available',
        fuel_level: 100,
        engine_temp_c: 25,
        health_score: 100,
        lat: 11.02,
        lng: 77.01,
        engine_hours_per_day: 0,
        idle_hours_per_day: 0,
        total_engine_hours: 0,
        fuel_consumed_l_day: 0,
        hydraulic_pressure_psi: 3500,
        vibration_level_hz: 10,
      })
      await refreshData()
      setShowAdd(false)
      setAddForm({ id: '', type: 'Excavator', capacity_tons: 25, daily_rate: 450, description: '', status: 'Available' })
    } catch (err) {
      setAddError(err.response?.data?.detail || err.message || 'Registration failed.')
    } finally {
      setAddLoading(false)
    }
  }

  const statusStyle = (s) => {
    if (s === 'In-Use' || s === 'in_use') return 'bg-[#FFCD00]/10 text-[#FFCD00]'
    if (s === 'Available' || s === 'available') return 'bg-emerald-500/10 text-emerald-400'
    if (s === 'Reserved' || s === 'reserved') return 'bg-sky-500/10 text-sky-400'
    return 'bg-zinc-800 text-zinc-400'
  }

  const healthColor = (h) => h >= 80 ? 'text-emerald-400' : h >= 60 ? 'text-yellow-400' : 'text-red-400'

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-sm font-bold text-white">Fleet Inventory</h2>
          <p className="text-2xs text-zinc-500 mt-0.5">
            {equipment.length} assets registered in MongoDB Atlas · {equipment.filter(e => e.status === 'Available').length} available
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={refreshData} className="p-1.5 text-zinc-500 hover:text-white border border-zinc-800 rounded bg-zinc-900 transition-all">
            <RefreshCw size={12} />
          </button>
          <button onClick={() => setShowAdd(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFCD00] hover:bg-[#E5A900] text-black text-2xs font-bold rounded transition-all">
            <Plus size={13} /> Register Asset
          </button>
        </div>
      </div>

      {/* Fleet summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ['Total Fleet', equipment.length, 'text-zinc-300'],
          ['Available', equipment.filter(e => e.status === 'Available').length, 'text-emerald-400'],
          ['In-Use', equipment.filter(e => e.status === 'In-Use').length, 'text-[#FFCD00]'],
          ['Avg Health', `${equipment.length ? Math.round(equipment.reduce((a, e) => a + (e.healthScore || e.health_score || 85), 0) / equipment.length) : 0}%`, 'text-sky-400'],
        ].map(([k, v, c]) => (
          <div key={k} className="bg-zinc-900/40 border border-zinc-800 rounded p-3">
            <p className="text-3xs text-zinc-500 uppercase">{k}</p>
            <p className={`text-xl font-black mt-1 ${c}`}>{v}</p>
          </div>
        ))}
      </div>

      {/* Type filter */}
      <div className="flex gap-1.5 flex-wrap">
        {['All', 'Excavator', 'Bulldozer', 'Crane', 'Grader', 'Loader'].map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={`px-3 py-1 text-3xs font-semibold rounded border transition-all ${filter === t ? 'bg-[#FFCD00] border-[#FFCD00] text-black' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-white'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Equipment Table */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-2xs font-mono">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-500 uppercase tracking-wider text-3xs">
                <th className="px-4 py-3 font-bold">ID</th>
                <th className="px-4 py-3 font-bold">Type</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Site</th>
                <th className="px-4 py-3 font-bold">Health</th>
                <th className="px-4 py-3 font-bold">Engine hrs/d</th>
                <th className="px-4 py-3 font-bold">Idle hrs/d</th>
                <th className="px-4 py-3 font-bold">Total Hrs</th>
                <th className="px-4 py-3 font-bold">Last Operator</th>
                <th className="px-4 py-3 font-bold">Fuel</th>
                <th className="px-4 py-3 font-bold">Temp</th>
                <th className="px-4 py-3 font-bold">Rate/day</th>
                <th className="px-4 py-3 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 text-zinc-300">
              {filtered.map(eq => {
                const fuel = eq.fuelLevel ?? eq.fuel_level ?? 80
                const temp = eq.temperature ?? eq.engine_temp_c ?? 25
                const health = eq.healthScore ?? eq.health_score ?? 85
                const siteId = eq.site_id || eq.siteId
                const lastOp = eq.last_operator_id || eq.lastOperatorId
                return (
                  <tr key={eq.id} className="hover:bg-zinc-900/40 transition-all">
                    <td className="px-4 py-2.5 text-[#FFCD00] font-bold">{eq.id}</td>
                    <td className="px-4 py-2.5">{eq.type}</td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-3xs font-bold uppercase ${statusStyle(eq.status)}`}>{eq.status}</span>
                    </td>
                    <td className="px-4 py-2.5">{!siteId || siteId === 'NULL' ? <span className="text-zinc-600">—</span> : siteId}</td>
                    <td className="px-4 py-2.5">
                      <span className={`font-bold ${healthColor(health)}`}>{typeof health === 'number' ? health.toFixed(0) : health}%</span>
                    </td>
                    <td className="px-4 py-2.5">{eq.engineHoursPerDay ?? eq.engine_hours_per_day ?? 0}h</td>
                    <td className="px-4 py-2.5">{eq.idleHoursPerDay ?? eq.idle_hours_per_day ?? 0}h</td>
                    <td className="px-4 py-2.5">{(eq.total_engine_hours || 0).toLocaleString()}h</td>
                    <td className="px-4 py-2.5">{!lastOp || lastOp === 'NULL' ? <span className="text-zinc-600">—</span> : lastOp}</td>
                    <td className="px-4 py-2.5">
                      <span className={fuel < 30 ? 'text-red-400 font-bold' : 'text-zinc-300'}>{fuel}%</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={temp > 100 ? 'text-red-400 font-bold animate-pulse' : 'text-zinc-300'}>{temp}°C</span>
                    </td>
                    <td className="px-4 py-2.5 text-[#FFCD00]">${eq.dailyRate ?? eq.daily_rate ?? 0}</td>
                    <td className="px-4 py-2.5">
                      <button onClick={() => setSelected(eq)}
                        className="p-1.5 text-zinc-500 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded transition-all">
                        <Eye size={12} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Equipment Detail Inspector Panel */}
      {selected && (
        <div className="bg-zinc-900/60 border border-[#FFCD00]/20 rounded p-5 space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 bg-[#FFCD00] text-black text-3xs font-black rounded font-mono">{selected.id}</span>
                <span className="text-sm font-bold text-white">{selected.type} · Live Diagnostics</span>
                <span className={`px-2 py-0.5 rounded text-3xs font-bold ${statusStyle(selected.status)}`}>{selected.status}</span>
              </div>
              <p className="text-2xs text-zinc-500 max-w-2xl">{selected.description}</p>
            </div>
            <button onClick={() => setSelected(null)} className="text-zinc-500 hover:text-white"><XCircle size={18} /></button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-2xs font-mono">
            {[
              ['GPS Coords', `${(selected.lat || 0).toFixed(4)}°N, ${Math.abs(selected.lng || 0).toFixed(4)}°W`],
              ['Rate/day', `$${selected.dailyRate ?? selected.daily_rate ?? 0}`],
              ['Capacity', `${selected.capacity_tons || selected.capacityTons || 'N/A'} tons`],
              ['Total Engine Hrs', `${(selected.total_engine_hours || 0).toLocaleString()}h`],
              ['Health Score', `${(selected.healthScore || selected.health_score || 85).toFixed ? (selected.healthScore || selected.health_score || 85).toFixed(1) : selected.healthScore || 85}%`],
            ].map(([k, v]) => (
              <div key={k} className="p-3 bg-zinc-950/60 border border-zinc-900 rounded">
                <p className="text-4xs text-zinc-600 uppercase tracking-wider">{k}</p>
                <p className="text-white font-bold mt-1">{v}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              ['Fuel Level', `${selected.fuelLevel ?? selected.fuel_level ?? 80}%`, (selected.fuelLevel ?? selected.fuel_level ?? 80), 100, 30, 'bg-[#FFCD00]', 'bg-red-500', Fuel],
              ['Engine Temperature', `${selected.temperature ?? selected.engine_temp_c ?? 25}°C`, (selected.temperature ?? selected.engine_temp_c ?? 25), 120, 100, 'bg-emerald-500', 'bg-red-500', Thermometer],
            ].map(([label, val, curr, max, threshold, okColor, badColor, Icon]) => (
              <div key={label} className="space-y-1.5">
                <div className="flex justify-between text-3xs text-zinc-500">
                  <span className="flex items-center gap-1"><Icon size={10} className="text-[#FFCD00]" />{label}</span>
                  <span className={curr > threshold ? 'text-red-400 font-bold' : 'text-zinc-300'}>{val}</span>
                </div>
                <div className="h-1.5 bg-zinc-950 rounded-full border border-zinc-900 overflow-hidden">
                  <div className={`h-full rounded-full ${curr > threshold ? badColor : okColor}`} style={{ width: `${Math.min((curr / max) * 100, 100)}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 font-mono text-2xs">
            {[
              ['Hydraulic Pressure', `${selected.hydraulic_pressure_psi || 0} PSI`],
              ['Vibration Level', `${selected.vibration_level_hz || 0} Hz`],
              ['Fuel Consumed', `${selected.fuel_consumed_l_day || 0} L/day`],
            ].map(([k, v]) => (
              <div key={k} className="p-3 bg-zinc-950/60 border border-zinc-900 rounded">
                <p className="text-4xs text-zinc-600 uppercase">{k}</p>
                <p className="text-zinc-300 font-bold mt-1">{v}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Equipment Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl w-full max-w-sm space-y-4">
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-[#FFCD00]" />
              <h4 className="text-sm font-bold text-white">Register New Asset</h4>
            </div>
            <div className="space-y-3">
              {[
                ['Equipment ID', 'id', 'text', 'EQX1010'],
                ['Description', 'description', 'text', 'CAT machine description...'],
              ].map(([label, key, type, ph]) => (
                <div key={key}>
                  <label className="block text-3xs text-zinc-600 uppercase mb-1">{label}</label>
                  <input type={type} value={addForm[key]} onChange={e => setAddForm(p => ({ ...p, [key]: e.target.value }))}
                    placeholder={ph}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-2xs text-white focus:outline-none focus:border-[#FFCD00]" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-3xs text-zinc-600 uppercase mb-1">Type</label>
                  <select value={addForm.type} onChange={e => setAddForm(p => ({ ...p, type: e.target.value }))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-2xs text-white focus:outline-none focus:border-[#FFCD00]">
                    {['Excavator', 'Bulldozer', 'Crane', 'Grader', 'Loader'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-3xs text-zinc-600 uppercase mb-1">Daily Rate $</label>
                  <input type="number" value={addForm.daily_rate} onChange={e => setAddForm(p => ({ ...p, daily_rate: e.target.value }))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-2xs text-white focus:outline-none focus:border-[#FFCD00]" />
                </div>
              </div>
            </div>
            {addError && <div className="p-2 bg-red-950/20 border border-red-900/30 rounded text-red-400 text-3xs">{addError}</div>}
            <div className="flex gap-2">
              <button onClick={() => setShowAdd(false)} className="flex-1 py-2 bg-zinc-800 text-zinc-300 text-2xs rounded border border-zinc-700">Cancel</button>
              <button onClick={handleAddEquipment} disabled={addLoading || !addForm.id.trim()}
                className="flex-1 py-2 bg-[#FFCD00] hover:bg-[#E5A900] text-black text-2xs font-bold rounded disabled:opacity-60">
                {addLoading ? 'Registering...' : 'Register to DB'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
