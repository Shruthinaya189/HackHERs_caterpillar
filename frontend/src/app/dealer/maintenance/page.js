'use client'
import { useState, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { AlertTriangle, Shield, Zap, Loader2, RefreshCw, Activity } from 'lucide-react'
import { predictionApi, aiService } from '../../../services/api'

export default function MaintenancePage() {
  const { equipment, triggerAnomaly, resetSimulator } = useApp()
  const [selectedEqId, setSelectedEqId] = useState(equipment[0]?.id || '')
  const [action, setAction] = useState('fuel_theft')
  const [maintenancePredictions, setMaintenancePredictions] = useState([])
  const [anomalySummary, setAnomalySummary] = useState(null)
  const [loadingPredictions, setLoadingPredictions] = useState(false)
  const [loadingAnomaly, setLoadingAnomaly] = useState(false)
  const [injecting, setInjecting] = useState(false)

  const anomalyOptions = [
    { key: 'fuel_theft', label: 'Fuel Theft', color: 'text-red-400', bg: 'bg-red-500/10 border-red-600/30' },
    { key: 'overheating', label: 'Overheating', color: 'text-red-400', bg: 'bg-red-500/10 border-red-600/30' },
    { key: 'geofence', label: 'Geofence Breach', color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-600/30' },
    { key: 'excessive_idle', label: 'Excessive Idling', color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-600/30' },
  ]

  // Load XGBoost maintenance predictions for ALL equipment
  const loadPredictions = async () => {
    setLoadingPredictions(true)
    try {
      const results = await Promise.all(
        equipment.map(async (eq) => {
          const pred = await predictionApi.predictMaintenance(eq)
          const risk = pred.predicted_maintenance_due_days
            ? Math.round(100 - Math.min(pred.predicted_maintenance_due_days, 100))
            : 50
          return {
            id: eq.id,
            type: eq.type,
            healthScore: eq.healthScore || eq.health_score || 85,
            maintenanceDueDays: pred.predicted_maintenance_due_days || 30,
            riskLevel: pred.risk_level || 'MEDIUM',
            statusSummary: pred.status_summary || '',
            risk,
            component: getComponentFromRisk(eq, risk),
            issue: pred.status_summary || getIssueFromEquipment(eq),
          }
        })
      )
      setMaintenancePredictions(results.sort((a, b) => a.maintenanceDueDays - b.maintenanceDueDays))
    } catch (err) {
      console.error('Maintenance prediction error:', err)
    } finally {
      setLoadingPredictions(false)
    }
  }

  // Load Isolation Forest anomaly summary from Module 2
  const loadAnomalySummary = async () => {
    setLoadingAnomaly(true)
    try {
      const res = await aiService.getAnomalySummary()
      setAnomalySummary(res)
    } catch {
      setAnomalySummary(null)
    } finally {
      setLoadingAnomaly(false)
    }
  }

  useEffect(() => {
    if (equipment.length > 0) {
      setSelectedEqId(equipment[0].id)
      loadPredictions()
      loadAnomalySummary()
    }
  }, [equipment.length])

  const handleInjectAnomaly = async () => {
    setInjecting(true)
    triggerAnomaly(selectedEqId, action)
    // Also call Module 2 detect-anomaly for the selected equipment
    const eq = equipment.find(e => e.id === selectedEqId)
    if (eq) {
      const telemetry = {
        equipment_id: eq.id,
        engine_hours_per_day: action === 'overheating' ? 12 : eq.engineHoursPerDay || 6,
        idle_hours_per_day: action === 'excessive_idle' ? 12 : eq.idleHoursPerDay || 1,
        fuel_consumed_l_day: action === 'fuel_theft' ? 1 : eq.fuel_consumed_l_day || 60,
        engine_temp_c: action === 'overheating' ? 115 : eq.engine_temp_c || 85,
        hydraulic_pressure_psi: eq.hydraulic_pressure_psi || 3500,
        vibration_level_hz: eq.vibration_level_hz || 11,
        health_score: eq.healthScore || 85,
        geofence_status: action === 'geofence' ? 'Out-Of-Bounds' : 'In-Bounds',
        current_lat: eq.lat || 11.02,
        current_lon: eq.lng || 77.01,
      }
      await aiService.detectAnomaly(telemetry)
    }
    setTimeout(() => setInjecting(false), 1200)
  }

  const riskColor = (risk) => risk > 70 ? 'bg-red-500' : risk > 45 ? 'bg-yellow-500' : 'bg-emerald-500'
  const riskTextColor = (risk) => risk > 70 ? 'text-red-400' : risk > 45 ? 'text-yellow-400' : 'text-emerald-400'
  const levelColor = (level) => ({ CRITICAL: 'text-red-400', HIGH: 'text-orange-400', MEDIUM: 'text-yellow-400', LOW: 'text-emerald-400' }[level] || 'text-zinc-400')

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-white">Health & Predictive Maintenance</h2>
          <p className="text-2xs text-zinc-500 mt-0.5">XGBoost maintenance predictions from 6,000-record dataset · IsolationForest anomaly detection</p>
        </div>
        <button onClick={() => { loadPredictions(); loadAnomalySummary() }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white text-3xs rounded transition-all">
          <RefreshCw size={11} />Refresh AI
        </button>
      </div>

      {/* Anomaly Summary from Isolation Forest */}
      {anomalySummary && (
        <div className="bg-zinc-900/40 border border-zinc-800 rounded p-4">
          <div className="flex items-center gap-2 mb-3">
            <Activity size={14} className="text-[#FFCD00]" />
            <p className="text-2xs font-bold text-white uppercase tracking-wide">IsolationForest Dataset Anomaly Summary</p>
            {loadingAnomaly && <Loader2 size={12} className="animate-spin text-zinc-500" />}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            {Object.entries(anomalySummary.anomaly_counts || {}).map(([type, count]) => (
              <div key={type} className="bg-zinc-950/60 border border-zinc-900 rounded p-3">
                <p className="text-4xs text-zinc-600 uppercase">{type}</p>
                <p className={`text-lg font-black mt-0.5 ${type === 'Normal' ? 'text-emerald-400' : 'text-red-400'}`}>{count?.toLocaleString()}</p>
              </div>
            ))}
          </div>
          {anomalySummary.recent_anomalies?.length > 0 && (
            <div className="space-y-2">
              <p className="text-3xs text-zinc-600 uppercase font-semibold">Recent Detections</p>
              {anomalySummary.recent_anomalies.slice(0, 3).map((a, i) => (
                <div key={i} className="flex items-center gap-3 p-2.5 bg-zinc-950/40 border border-zinc-900 rounded font-mono text-3xs">
                  <span className={`px-1.5 py-0.5 rounded font-bold text-4xs ${a.severity === 'Critical' ? 'bg-red-900/30 text-red-400 border border-red-900/30' : 'bg-yellow-900/30 text-yellow-400 border border-yellow-900/30'}`}>
                    {a.severity?.toUpperCase()}
                  </span>
                  <span className="text-[#FFCD00] font-bold">{a.equipment_id}</span>
                  <span className="text-zinc-400">{a.equipment_type}</span>
                  <span className="text-zinc-500 flex-1">{a.description}</span>
                  <span className="text-zinc-600">{Math.round((a.confidence || 0.9) * 100)}% conf.</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Demo Simulator Panel */}
        <div className="lg:col-span-2 bg-zinc-900/40 border border-zinc-800 rounded p-5 space-y-5">
          <div className="flex items-center gap-2">
            <Shield size={14} className="text-[#FFCD00]" />
            <p className="text-2xs font-bold text-white uppercase tracking-wide">Demo Anomaly Injector</p>
          </div>
          <p className="text-3xs text-zinc-500 leading-relaxed">
            Select a target machine and anomaly type. Clicking Inject triggers the IsolationForest detector (Module 2) and cascades alerts to the Dashboard.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-3xs font-semibold text-zinc-600 uppercase mb-1.5">1. Target Equipment</label>
              <select value={selectedEqId} onChange={e => setSelectedEqId(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-2xs rounded px-3 py-2 text-white focus:outline-none focus:border-[#FFCD00]">
                {equipment.map(e => (
                  <option key={e.id} value={e.id}>{e.id} · {e.type} ({e.status})</option>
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

            <button onClick={handleInjectAnomaly} disabled={injecting}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white text-2xs font-bold rounded transition-all flex items-center justify-center gap-2 disabled:opacity-60">
              {injecting ? <Loader2 size={13} className="animate-spin" /> : <AlertTriangle size={13} />}
              {injecting ? 'Injecting...' : 'Inject Anomaly Now'}
            </button>

            <button onClick={resetSimulator}
              className="w-full py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 text-3xs font-semibold rounded transition-all">
              Reset All Demo Data
            </button>
          </div>
        </div>

        {/* XGBoost Maintenance Prediction Table */}
        <div className="lg:col-span-3 bg-zinc-900/40 border border-zinc-800 rounded overflow-hidden">
          <div className="px-5 py-3 bg-zinc-950/60 border-b border-zinc-900 flex items-center justify-between">
            <p className="text-2xs font-bold text-white uppercase tracking-wide">XGBoost Predictive Maintenance Queue</p>
            {loadingPredictions && <Loader2 size={12} className="animate-spin text-[#FFCD00]" />}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-2xs font-mono">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-600 text-3xs uppercase">
                  <th className="px-4 py-2.5 font-bold">Asset</th>
                  <th className="px-4 py-2.5 font-bold">Health</th>
                  <th className="px-4 py-2.5 font-bold">Issue Summary</th>
                  <th className="px-4 py-2.5 font-bold">Risk</th>
                  <th className="px-4 py-2.5 font-bold">Due In</th>
                  <th className="px-4 py-2.5 font-bold">Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-zinc-300">
                {loadingPredictions ? (
                  <tr><td colSpan={6} className="text-center py-6 text-zinc-500 text-3xs">
                    <Loader2 size={16} className="animate-spin mx-auto mb-1 text-[#FFCD00]" />
                    Running XGBoost predictions...
                  </td></tr>
                ) : maintenancePredictions.map((p, i) => (
                  <tr key={i} className="hover:bg-zinc-900/30">
                    <td className="px-4 py-2.5">
                      <p className="text-[#FFCD00] font-bold">{p.id}</p>
                      <p className="text-4xs text-zinc-600">{p.type}</p>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`font-bold ${p.healthScore >= 80 ? 'text-emerald-400' : p.healthScore >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{p.healthScore?.toFixed(0)}%</span>
                    </td>
                    <td className="px-4 py-2.5 text-zinc-400 text-3xs max-w-[180px]">{p.issue}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                          <div className={`h-full rounded-full ${riskColor(p.risk)}`} style={{ width: `${p.risk}%` }} />
                        </div>
                        <span className={`font-bold ${riskTextColor(p.risk)}`}>{p.risk}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5">{Math.round(p.maintenanceDueDays)}d</td>
                    <td className={`px-4 py-2.5 font-bold text-3xs ${levelColor(p.riskLevel)}`}>{p.riskLevel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Fleet Telemetry Grid */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded p-5 space-y-3">
        <p className="text-2xs font-bold text-white uppercase tracking-wide flex items-center gap-2">
          <Zap size={13} className="text-[#FFCD00]" /> Real-Time Fleet Diagnostics
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {equipment.slice(0, 8).map(eq => (
            <div key={eq.id} className="p-3 bg-zinc-950/60 border border-zinc-900 rounded space-y-2 font-mono text-2xs hover:border-zinc-800 transition-all">
              <div className="flex justify-between items-center">
                <span className="text-[#FFCD00] font-bold">{eq.id}</span>
                <span className={`text-4xs px-1.5 py-0.5 rounded font-bold ${eq.status === 'Available' ? 'text-emerald-400 bg-emerald-900/20' : eq.status === 'In-Use' ? 'text-[#FFCD00] bg-[#FFCD00]/10' : 'text-zinc-400 bg-zinc-900'}`}>
                  {eq.status}
                </span>
              </div>
              <p className="text-4xs text-zinc-600">{eq.type}</p>
              <div className="space-y-1.5">
                {[
                  ['Fuel', `${eq.fuelLevel ?? eq.fuel_level ?? 80}%`, (eq.fuelLevel ?? eq.fuel_level ?? 80) < 30],
                  ['Temp', `${eq.temperature ?? eq.engine_temp_c ?? 25}°C`, (eq.temperature ?? eq.engine_temp_c ?? 25) > 100],
                  ['Health', `${(eq.healthScore ?? eq.health_score ?? 85).toFixed(0)}%`, (eq.healthScore ?? eq.health_score ?? 85) < 60],
                ].map(([k, v, alert]) => (
                  <div key={k} className="flex justify-between text-3xs">
                    <span className="text-zinc-600">{k}</span>
                    <span className={alert ? 'text-red-400 font-bold animate-pulse' : 'text-zinc-300 font-semibold'}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function getComponentFromRisk(eq, risk) {
  if (risk > 70) return 'Hydraulic System'
  if (risk > 50) return 'Engine / Cooling'
  if (risk > 30) return 'Track Assembly'
  return 'General Maintenance'
}

function getIssueFromEquipment(eq) {
  const temp = eq.engine_temp_c || eq.temperature || 25
  const health = eq.healthScore || eq.health_score || 85
  const idle = eq.idleHoursPerDay || eq.idle_hours_per_day || 0
  if (temp > 95) return 'Engine overheating risk detected.'
  if (health < 60) return 'Significant health score degradation.'
  if (idle > 8) return 'High idle hours reducing component lifespan.'
  return 'Routine checkup scheduled.'
}
