import React, { useState } from 'react';
import SemanticSearchBox from '../components/anomaly/SemanticSearchBox';
import { Search, Filter, Wrench, CheckCircle, ArrowRight } from 'lucide-react';

export default function EquipmentSearch() {
  const [selectedItem, setSelectedItem] = useState(null);

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 p-4 sm:p-8 space-y-8">
      {/* Header Banner */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-400 text-xs font-bold font-mono">
              Module 2 — Vector Search Engine
            </span>
            <span className="text-xs text-slate-500 font-mono">6,000 Caterpillar Catalog Records</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans tracking-tight">
            AI-Powered Equipment Search & Discovery
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Find optimal Caterpillar machinery by typing your project requirements in natural language.
          </p>
        </div>
      </div>

      {/* Semantic Search Widget */}
      <div className="max-w-5xl mx-auto space-y-6">
        <SemanticSearchBox onSelectEquipment={(item) => setSelectedItem(item)} />

        {/* Selected Equipment Modal / Confirmation Toast */}
        {selectedItem && (
          <div className="glass-panel rounded-2xl p-6 border border-amber-400/40 bg-slate-900/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-400 flex items-center justify-center text-slate-950 font-bold text-lg">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base text-white">{selectedItem.equipment_id}</span>
                  <span className="px-2 py-0.5 rounded text-xs bg-amber-400 text-slate-950 font-bold">
                    {selectedItem.type}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  Capacity: {selectedItem.capacity_tons} Tons • Project: {selectedItem.project_type} • Rate: ${selectedItem.daily_rate_usd}/day
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedItem(null)}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Clear Selection
              </button>
              <button
                onClick={() => alert(`Confirmed rental selection for ${selectedItem.equipment_id} (${selectedItem.type})!`)}
                className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <span>Proceed to Booking</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
