import React, { useState, useEffect } from 'react';
import { aiService } from '../services/aiService';
import TelemetryAlertList from '../components/anomaly/TelemetryAlertList';
import AIChatWidget from '../components/anomaly/AIChatWidget';
import { ShieldAlert, Flame, MapPin, Clock, Activity, Cpu, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function AnomalyReports() {
  const [summaryData, setSummaryData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showChatModal, setShowChatModal] = useState(false);

  const fetchSummary = async () => {
    setIsLoading(true);
    try {
      const data = await aiService.getAnomalySummary();
      setSummaryData(data);
    } catch (err) {
      console.error('Error fetching summary:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleResolveAlert = (eqId) => {
    if (!summaryData) return;
    setSummaryData(prev => ({
      ...prev,
      recent_anomalies: prev.recent_anomalies.filter(item => item.equipment_id !== eqId)
    }));
  };

  const counts = summaryData?.anomaly_counts || { Normal: 5070, 'Unauthorized Move': 344, 'Overheating Risk': 299, 'High Idle': 287 };

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 p-4 sm:p-8 space-y-8">
      {/* Top Header Banner */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-400 text-xs font-bold font-mono uppercase tracking-wider">
              Module 2 — Anomaly & AI Core
            </span>
            <span className="text-xs text-slate-500 font-mono">Telemetry Analytics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-extrabold tracking-tight">
            Fleet Telemetry & Anomaly Intelligence
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Real-time Isolation Forest ML detection monitoring 6,000 Caterpillar machines for Geofence Breaches, Overheating, and Fuel Wastage.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchSummary}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors flex items-center gap-2 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-amber-400' : ''}`} />
            <span>Refresh Telemetry</span>
          </button>
          <button
            onClick={() => setShowChatModal(!showChatModal)}
            className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer"
          >
            <Cpu className="w-4 h-4" />
            <span>{showChatModal ? 'Hide Assistant' : 'Launch CAT-AI Studio'}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Monitored */}
        <div className="glass-panel glass-panel-hover rounded-xl p-5 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>TOTAL FLEET MONITORED</span>
            <Activity className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white">
            {(summaryData?.total_records || 6000).toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1 font-medium">
            <CheckCircle2 className="w-3 h-3" />
            <span>{counts.Normal || 5070} Normal Operating Machines</span>
          </div>
        </div>

        {/* Geofence Breach */}
        <div className="glass-panel glass-panel-hover rounded-xl p-5 border border-slate-800 border-l-4 border-l-red-500">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>UNAUTHORIZED MOVE</span>
            <MapPin className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-red-400">
            {counts['Unauthorized Move'] || 344}
          </div>
          <div className="text-[11px] text-red-400/80 flex items-center gap-1 mt-1 font-medium">
            <ShieldAlert className="w-3 h-3" />
            <span>Geofence Boundary Violations</span>
          </div>
        </div>

        {/* Overheating Risk */}
        <div className="glass-panel glass-panel-hover rounded-xl p-5 border border-slate-800 border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>OVERHEATING RISK</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-400">
            {counts['Overheating Risk'] || 299}
          </div>
          <div className="text-[11px] text-amber-400/80 flex items-center gap-1 mt-1 font-medium">
            <AlertTriangle className="w-3 h-3" />
            <span>Coolant Temp &gt; 90.0°C</span>
          </div>
        </div>

        {/* High Idle */}
        <div className="glass-panel glass-panel-hover rounded-xl p-5 border border-slate-800 border-l-4 border-l-yellow-500">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>HIGH IDLE WASTAGE</span>
            <Clock className="w-4 h-4 text-yellow-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-yellow-400">
            {counts['High Idle'] || 287}
          </div>
          <div className="text-[11px] text-yellow-400/80 flex items-center gap-1 mt-1 font-medium">
            <Clock className="w-3 h-3" />
            <span>&gt; 6.0 Idle Hrs/Day</span>
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Anomaly Alerts Feed (2 Columns Wide) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-white font-extrabold flex items-center gap-2">
              Active Telemetry Threat Stream
              <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                Isolation Forest Scanned
              </span>
            </h2>
          </div>

          <TelemetryAlertList
            anomalies={summaryData?.recent_anomalies || []}
            onResolve={handleResolveAlert}
          />
        </div>

        {/* Right Column: AI Assistant Panel */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-white font-sans flex items-center gap-2">
              CAT-AI Diagnostic Assistant
            </h2>
          </div>
          <AIChatWidget inline={true} />
        </div>
      </div>
    </div>
  );
}
