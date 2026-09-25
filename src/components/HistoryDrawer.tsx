import React, { useState } from 'react';
import { HistoryItem } from '../types/analyzer';
import { 
  X, 
  Search, 
  Clock, 
  Trash2, 
  FileCode, 
  ArrowRight, 
  Zap, 
  ChevronRight,
  Filter
} from 'lucide-react';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onSelectHistoryItem: (item: HistoryItem) => void;
  onDeleteItem: (id: string) => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onSelectHistoryItem,
  onDeleteItem,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLang, setFilterLang] = useState<string>('all');

  if (!isOpen) return null;

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.timeComplexity.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesLang = filterLang === 'all' || item.language === filterLang;
    return matchesSearch && matchesLang;
  });

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex">
      {/* Sliding Drawer Container */}
      <div 
        className="relative w-full max-w-md bg-[#13131F] border-r border-cyan-500/30 h-full flex flex-col shadow-2xl animate-in slide-in-from-left duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Analysis History & Benchmarks
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">
                {history.length} saved analyses in vault
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-white/5 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by code, O(n) bound, filename..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950/80 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 font-mono focus:outline-none focus:border-cyan-500/50 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Quick filter pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-mono scrollbar-none pb-0.5">
            {['all', 'python', 'javascript', 'cpp', 'java'].map((lang) => (
              <button
                key={lang}
                onClick={() => setFilterLang(lang)}
                className={`px-2 py-0.5 rounded capitalize transition-colors cursor-pointer whitespace-nowrap ${
                  filterLang === lang
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 scrollbar-thin">
          {filteredHistory.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs space-y-2">
              <FileCode className="w-8 h-8 text-slate-600 mx-auto" />
              <p>No matching analyses found</p>
              <span className="text-[10px] text-slate-600 font-mono">
                Run an analysis in Zone 2 to record a benchmark
              </span>
            </div>
          ) : (
            filteredHistory.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onSelectHistoryItem(item);
                  onClose();
                }}
                className="group relative p-3 rounded-xl bg-slate-900/50 border border-white/5 hover:border-cyan-500/40 hover:bg-slate-900/80 transition-all duration-200 cursor-pointer flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {item.filename}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/5 text-slate-400 uppercase">
                      {item.language}
                    </span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteItem(item.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-white/5 transition-all"
                    title="Delete record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono mt-1">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-500/30">
                      Time: {item.timeComplexity}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-purple-950/60 text-purple-300 border border-purple-500/30">
                      Space: {item.spaceComplexity}
                    </span>
                  </div>
                  <span className="text-slate-500 text-[10px]">{item.timestamp}</span>
                </div>

                <div className="mt-2 pt-1.5 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-400">
                  <span className="text-emerald-400 font-mono">
                    Efficiency: {item.efficiencyScore}%
                  </span>
                  <span className="flex items-center gap-1 group-hover:text-cyan-300 transition-colors">
                    Load into Editor <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-white/10 bg-slate-950/40 text-[11px] font-mono text-slate-500 flex items-center justify-between">
          <span>Synced with Firebase ID Token</span>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            Close Drawer
          </button>
        </div>
      </div>

      {/* Outside click area */}
      <div className="flex-1" onClick={onClose} />
    </div>
  );
};
