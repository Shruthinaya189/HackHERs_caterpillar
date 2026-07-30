import React from 'react';
import AIChatWidget from '../components/anomaly/AIChatWidget';
import { Bot, Sparkles, ShieldAlert, Cpu, Terminal } from 'lucide-react';

export default function AIAssistantChat() {
  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 p-4 sm:p-8 space-y-6">
      {/* Top Banner */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-400 text-xs font-bold font-mono">
              Module 2 — AI Assistant Studio
            </span>
            <span className="text-xs text-slate-500 font-mono">Ollama Qwen2.5 / Local LLM</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white font-sans tracking-tight flex items-center gap-2">
            CAT-AI Conversational Copilot
            <Sparkles className="w-5 h-5 text-amber-400" />
          </h1>
          <p className="text-xs text-slate-400">
            Interactive Q&A for diagnostics, fleet specifications, geofence security actions, and maintenance troubleshooting.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono text-slate-300">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span>Local Context: 6,000 Machines Loaded</span>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="max-w-4xl mx-auto">
        <AIChatWidget inline={true} />
      </div>
    </div>
  );
}
