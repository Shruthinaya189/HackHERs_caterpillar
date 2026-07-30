import React, { useState } from 'react';
import { Search, Sparkles, SlidersHorizontal, Cpu, CheckCircle2, ArrowRight, DollarSign, Weight } from 'lucide-react';
import { aiService } from '../../services/aiService';

export default function SemanticSearchBox({ onSelectEquipment }) {
  const [query, setQuery] = useState('');
  const [equipmentType, setEquipmentType] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState(null);

  const sampleQueries = [
    "heavy excavator for trenching in rocky soil",
    "40-ton bulldozer for earthmoving & mining site",
    "crane for high-rise steel structure demolition",
    "grader for highway precision leveling"
  ];

  const handleSearch = async (searchPrompt = query) => {
    if (!searchPrompt.trim()) return;
    setIsLoading(true);
    try {
      const data = await aiService.semanticSearch(searchPrompt, 5, equipmentType || null);
      setSearchResults(data);
    } catch (err) {
      console.error("Semantic search error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-6">
      {/* Header Banner */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
              AI Vector Semantic Search
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 font-mono">
                SentenceTransformers (MiniLM-L6)
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Describe project requirements in natural language to find best-fit machinery.
            </p>
          </div>
        </div>
      </div>

      {/* Main Search Input */}
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSearch();
        }}
        className="space-y-3"
      >
        <div className="relative flex items-center">
          <Search className="w-5 h-5 text-slate-400 absolute left-4" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="e.g., 'Need a high-capacity machine for heavy demolition on mud terrain'"
            className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl pl-12 pr-28 py-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all font-medium"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="absolute right-2 px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <Cpu className="w-4 h-4 animate-spin text-slate-950" />
            ) : (
              <>
                <span>Search</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        {/* Quick Sample Query Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-slate-500 font-medium">Try:</span>
          {sampleQueries.map((sq, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setQuery(sq);
                handleSearch(sq);
              }}
              className="text-xs px-3 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors cursor-pointer"
            >
              "{sq}"
            </button>
          ))}
        </div>
      </form>

      {/* Search Results Display */}
      {searchResults && (
        <div className="space-y-4 pt-4 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Vector Search Query: <strong className="text-amber-300">"{searchResults.query}"</strong>
            </span>
            <span className="font-mono text-slate-300">Matches: {searchResults.total_matches}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {searchResults.results.map((item, idx) => (
              <div
                key={item.equipment_id || idx}
                className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 hover:border-amber-400/40 transition-all space-y-3 relative group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-white">
                      {item.equipment_id}
                    </span>
                    <span className="px-2 py-0.5 rounded text-xs bg-slate-800 text-amber-400 font-semibold border border-slate-700">
                      {item.type}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 bg-amber-400/10 border border-amber-400/30 px-2 py-0.5 rounded text-xs text-amber-300 font-mono font-bold">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>{(item.relevance_score * 100).toFixed(0)}% Match</span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-medium line-clamp-2">
                  {item.match_reason}
                </p>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-xs text-slate-400">
                  <div className="flex items-center gap-1">
                    <Weight className="w-3.5 h-3.5 text-slate-500" />
                    <span>{item.capacity_tons} Tons</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                    <span>${item.daily_rate_usd}/day</span>
                  </div>
                  <div className="flex items-center gap-1 justify-end">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-semibold">{item.health_score}% HP</span>
                  </div>
                </div>

                {onSelectEquipment && (
                  <button
                    onClick={() => onSelectEquipment(item)}
                    className="w-full mt-2 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-400 hover:text-slate-950 text-slate-200 font-bold text-xs transition-all cursor-pointer"
                  >
                    Select Equipment for Rental
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
