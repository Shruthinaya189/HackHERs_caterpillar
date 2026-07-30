import React from 'react';
import { AlertTriangle, ShieldAlert, Flame, Clock, MapPin, CheckCircle, ChevronRight, Activity } from 'lucide-react';

export default function AnomalyCard({ anomaly, onResolve }) {
  const {
    equipment_id = 'EQX1001',
    equipment_type = 'Excavator',
    project_type = 'General',
    anomaly_type = 'Normal',
    severity = 'Low',
    anomaly_score = 0.1,
    description = '',
    recommended_action = '',
    confidence = 0.95,
  } = anomaly;

  // Dynamic styling by severity & type
  const getSeverityBadge = () => {
    switch (severity.toLowerCase()) {
      case 'critical':
        return {
          bg: 'bg-red-500/10 border-red-500/30 text-red-400',
          icon: <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse" />,
          dot: 'bg-red-500 animate-ping',
        };
      case 'high':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
          icon: <Flame className="w-4 h-4 text-amber-400" />,
          dot: 'bg-amber-500',
        };
      case 'medium':
        return {
          bg: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
          icon: <Clock className="w-4 h-4 text-yellow-400" />,
          dot: 'bg-yellow-500',
        };
      default:
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
          icon: <CheckCircle className="w-4 h-4 text-emerald-400" />,
          dot: 'bg-emerald-500',
        };
    }
  };

  const badge = getSeverityBadge();

  const getTypeIcon = () => {
    switch (anomaly_type) {
      case 'Unauthorized Move':
        return <MapPin className="w-5 h-5 text-red-400" />;
      case 'Overheating Risk':
        return <Flame className="w-5 h-5 text-amber-400" />;
      case 'High Idle':
        return <Clock className="w-5 h-5 text-yellow-400" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-amber-400" />;
    }
  };

  return (
    <div className="glass-panel glass-panel-hover rounded-xl p-5 border border-slate-800 transition-all duration-300 relative overflow-hidden group">
      {/* Glow highlight bar */}
      <div
        className={`absolute top-0 left-0 right-0 h-1 ${
          severity.toLowerCase() === 'critical'
            ? 'bg-gradient-to-r from-red-600 via-rose-500 to-red-600'
            : severity.toLowerCase() === 'high'
            ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500'
            : 'bg-gradient-to-r from-slate-700 to-slate-600'
        }`}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-700/60 flex items-center justify-center shadow-inner">
            {getTypeIcon()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight text-white">
                {equipment_id}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                {equipment_type}
              </span>
              <span className="text-xs text-slate-400">• {project_type}</span>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
              <Activity className="w-3 h-3 text-amber-400" />
              Isolation Forest Anomaly Score:{' '}
              <span className="font-mono text-amber-300 font-semibold">
                {(anomaly_score * 100).toFixed(0)}%
              </span>
            </p>
          </div>
        </div>

        {/* Severity Badge */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${badge.bg}`}>
            <span className={`w-2 h-2 rounded-full ${badge.dot}`} />
            {badge.icon}
            <span>{severity.toUpperCase()} SEVERITY</span>
          </div>
        </div>
      </div>

      {/* Description & Action Box */}
      <div className="bg-slate-950/60 rounded-lg p-3.5 border border-slate-800/80 mb-4 space-y-2">
        <div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Telemetry Threat Diagnosis
          </span>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
            {description}
          </p>
        </div>

        {recommended_action && (
          <div className="pt-2 border-t border-slate-800/60">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
              AI Action Protocol
            </span>
            <p className="text-xs text-amber-200/90 font-medium">
              {recommended_action}
            </p>
          </div>
        )}
      </div>

      {/* Footer Info & Action Button */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span>
            Confidence:{' '}
            <strong className="text-slate-200">{(confidence * 100).toFixed(0)}%</strong>
          </span>
          <span>•</span>
          <span className="text-slate-400">Flag: <strong className="text-amber-400">{anomaly_type}</strong></span>
        </div>

        {onResolve && (
          <button
            onClick={() => onResolve(equipment_id)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors shadow-sm cursor-pointer"
          >
            <span>Resolve Alert</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
