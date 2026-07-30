import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import AnomalyReports from './pages/AnomalyReports';
import AIAssistantChat from './pages/AIAssistantChat';
import EquipmentSearch from './pages/EquipmentSearch';
import { ShieldAlert, Search, Bot, Activity, Cpu } from 'lucide-react';

function Navbar() {
  const location = useLocation();

  const navLinks = [
    { path: '/', label: 'Anomaly Intelligence', icon: <ShieldAlert className="w-4 h-4" /> },
    { path: '/search', label: 'Vector Semantic Search', icon: <Search className="w-4 h-4" /> },
    { path: '/chat', label: 'CAT-AI Studio', icon: <Bot className="w-4 h-4" /> },
  ];

  return (
    <nav className="glass-panel border-b border-slate-800 sticky top-0 z-50 px-4 sm:px-8 py-3 flex items-center justify-between">
      {/* Brand Logo */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-400 flex items-center justify-center font-extrabold text-slate-950 text-base shadow-md font-sans">
          CAT
        </div>
        <div>
          <span className="font-extrabold text-sm text-white tracking-tight font-sans block">
            Caterpillar Equipment Rental Platform
          </span>
          <span className="text-[10px] text-amber-400 font-mono font-semibold block">
            Module 2: Anomaly, Search & AI Copilot
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex items-center gap-2">
        {navLinks.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                isActive
                  ? 'bg-amber-400 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800'
              }`}
            >
              {link.icon}
              <span className="hidden sm:inline">{link.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#090D16] font-sans">
        <Navbar />
        <main className="max-w-7xl mx-auto">
          <Routes>
            <Route path="/" element={<AnomalyReports />} />
            <Route path="/anomalies" element={<AnomalyReports />} />
            <Route path="/search" element={<EquipmentSearch />} />
            <Route path="/chat" element={<AIAssistantChat />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
