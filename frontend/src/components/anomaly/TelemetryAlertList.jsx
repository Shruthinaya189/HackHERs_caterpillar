import React, { useState } from 'react';
import AnomalyCard from './AnomalyCard';
import { Filter, Search, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function TelemetryAlertList({ anomalies = [], onResolve }) {
  const [filterTab, setFilterTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredList = anomalies.filter(item => {
    const matchesSearch =
      (item.equipment_id || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.equipment_type || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.anomaly_type || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description || '').toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterTab === 'CRITICAL') return (item.severity || '').toUpperCase() === 'CRITICAL';
    if (filterTab === 'GEOFENCE') return (item.anomaly_type || '').includes('Unauthorized') || (item.anomaly_type || '').includes('Move');
    if (filterTab === 'OVERHEAT') return (item.anomaly_type || '').includes('Overheating');
    if (filterTab === 'IDLE') return (item.anomaly_type || '').includes('Idle');

    return true;
  });

  return (
    <div className="space-y-4">
      {/* Header Filters & Search Bar */}
      <div className="glass-panel rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border border-slate-800">
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 scrollbar-none">
          {[
            { id: 'ALL', label: 'All Alerts', count: anomalies.length },
            { id: 'CRITICAL', label: 'Critical Severity', count: anomalies.filter(a => a.severity === 'Critical').length },
            { id: 'GEOFENCE', label: 'Geofence Breach', count: anomalies.filter(a => a.anomaly_type === 'Unauthorized Move').length },
            { id: 'OVERHEAT', label: 'Overheating Risk', count: anomalies.filter(a => a.anomaly_type === 'Overheating Risk').length },
            { id: 'IDLE', label: 'High Idle', count: anomalies.filter(a => a.anomaly_type === 'High Idle').length },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                filterTab === tab.id
                  ? 'bg-amber-400 text-slate-950 shadow-md font-bold'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  filterTab === tab.id ? 'bg-slate-950 text-amber-400' : 'bg-slate-800 text-slate-300'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter by ID, machine, alert..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400/60 transition-colors"
          />
        </div>
      </div>

      {/* Alert Feed */}
      {filteredList.length === 0 ? (
        <div className="glass-panel rounded-xl p-12 text-center border border-slate-800/80">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3 opacity-80" />
          <h3 className="text-base font-bold text-slate-200">No active anomalies matching filter</h3>
          <p className="text-xs text-slate-400 mt-1">All telemetry channels report normal operating parameters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredList.map((item, idx) => (
            <AnomalyCard key={item.equipment_id || idx} anomaly={item} onResolve={onResolve} />
          ))}
        </div>
      )}
    </div>
  );
}
