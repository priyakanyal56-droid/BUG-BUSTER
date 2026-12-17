import React, { useState } from 'react';
import { EditorProblem, ProblemSeverity } from '../types/problems';
import { 
  XCircle, 
  AlertTriangle, 
  Info, 
  CheckCircle2, 
  ChevronUp, 
  ChevronDown, 
  Search, 
  ExternalLink,
  SlidersHorizontal,
  Sparkles,
  Maximize2,
  Minimize2
} from 'lucide-react';

interface ProblemsPanelProps {
  problems: EditorProblem[];
  isOpen: boolean;
  onToggleOpen: () => void;
  onSelectProblem: (problem: EditorProblem) => void;
  selectedProblemId?: string | null;
  filename: string;
}

export const ProblemsPanel: React.FC<ProblemsPanelProps> = ({
  problems,
  isOpen,
  onToggleOpen,
  onSelectProblem,
  selectedProblemId,
  filename,
}) => {
  const [filter, setFilter] = useState<'all' | 'error' | 'warning'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  // Calculate counts
  const errorCount = problems.filter((p) => p.severity === 'error').length;
  const warningCount = problems.filter((p) => p.severity === 'warning').length;

  // Filtered problems list
  const filteredProblems = problems.filter((p) => {
    if (filter === 'error' && p.severity !== 'error') return false;
    if (filter === 'warning' && p.severity !== 'warning') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchMsg = p.message.toLowerCase().includes(q);
      const matchRule = p.codeRule?.toLowerCase().includes(q) || false;
      const matchSource = p.source.toLowerCase().includes(q);
      const matchLine = String(p.line).includes(q);
      return matchMsg || matchRule || matchSource || matchLine;
    }
    return true;
  });

  return (
    <div
      className={`border-t border-white/10 bg-[#0D0F18]/95 backdrop-blur-xl transition-all duration-300 flex flex-col z-20 ${
        isOpen ? (isExpanded ? 'h-72' : 'h-48') : 'h-9'
      }`}
    >
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 🟢 TAB HEADER BAR: Summary, Filters, Search & Toggles        */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div 
        onClick={() => {
          if (!isOpen) onToggleOpen();
        }}
        className="h-9 shrink-0 px-3 bg-[#131525]/90 border-b border-white/5 flex items-center justify-between text-xs font-mono select-none cursor-pointer"
      >
        {/* Left Side: Title and Severity Counters */}
        <div className="flex items-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleOpen();
            }}
            className="flex items-center gap-1.5 font-bold text-slate-200 hover:text-white transition-colors cursor-pointer"
            title={isOpen ? "Collapse Problems Panel" : "Expand Problems Panel"}
          >
            {isOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 text-cyan-400" />
            )}
            <span className="text-[11px] tracking-wider uppercase">Problems</span>
          </button>

          {/* Error Count Badge */}
          <div className="flex items-center gap-2 text-[11px]">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (!isOpen) onToggleOpen();
                setFilter(filter === 'error' ? 'all' : 'error');
              }}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded cursor-pointer transition-all ${
                filter === 'error'
                  ? 'bg-red-500/20 text-red-300 border border-red-500/40 shadow-[0_0_10px_rgba(239,68,68,0.3)]'
                  : 'text-slate-400 hover:text-red-400'
              }`}
            >
              <XCircle className="w-3 h-3 text-red-400" />
              <span className={errorCount > 0 ? 'text-red-400 font-bold' : 'text-slate-500'}>
                {errorCount} {errorCount === 1 ? 'Error' : 'Errors'}
              </span>
            </button>

            {/* Warning Count Badge */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (!isOpen) onToggleOpen();
                setFilter(filter === 'warning' ? 'all' : 'warning');
              }}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded cursor-pointer transition-all ${
                filter === 'warning'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                  : 'text-slate-400 hover:text-amber-400'
              }`}
            >
              <AlertTriangle className="w-3 h-3 text-amber-400" />
              <span className={warningCount > 0 ? 'text-amber-400 font-bold' : 'text-slate-500'}>
                {warningCount} {warningCount === 1 ? 'Warning' : 'Warnings'}
              </span>
            </button>
          </div>
        </div>

        {/* Right Side: Filters, Search Box and Expand Height */}
        {isOpen && (
          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            {/* Quick Filter Search Input */}
            <div className="relative flex items-center">
              <Search className="w-3 h-3 text-slate-500 absolute left-2 pointer-events-none" />
              <input
                type="text"
                placeholder="Filter (e.g. line, syntax)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-36 sm:w-44 pl-6 pr-2 py-0.5 text-[10px] bg-slate-900/90 border border-white/10 rounded focus:outline-none focus:border-cyan-500/50 text-slate-200 placeholder-slate-600 font-mono"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-1 text-slate-500 hover:text-slate-300 text-[10px] px-1"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Filter Toggle Pills */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-950 p-0.5 rounded border border-white/5 text-[10px]">
              <button
                onClick={() => setFilter('all')}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  filter === 'all'
                    ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                All ({problems.length})
              </button>
              <button
                onClick={() => setFilter('error')}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  filter === 'error'
                    ? 'bg-red-500/20 text-red-300 font-bold'
                    : 'text-slate-500 hover:text-red-400'
                }`}
              >
                Errors ({errorCount})
              </button>
              <button
                onClick={() => setFilter('warning')}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  filter === 'warning'
                    ? 'bg-amber-500/20 text-amber-300 font-bold'
                    : 'text-slate-500 hover:text-amber-400'
                }`}
              >
                Warnings ({warningCount})
              </button>
            </div>

            {/* Expand / Minimize Height Button */}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
              title={isExpanded ? "Standard height" : "Expand panel height"}
            >
              {isExpanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
            </button>
          </div>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 🔵 ITEMIZED PROBLEMS LIST (Scrollable, Interactive)          */}
      {/* ───────────────────────────────────────────────────────────── */}
      {isOpen && (
        <div className="flex-1 min-h-0 overflow-y-auto p-1.5 space-y-1 font-mono text-xs select-none scrollbar-thin">
          {problems.length === 0 ? (
            /* Clean code state */
            <div className="flex flex-col items-center justify-center h-full py-6 text-center text-slate-500">
              <CheckCircle2 className="w-7 h-7 text-emerald-400/80 mb-2 animate-pulse" />
              <p className="text-emerald-300 text-xs font-semibold">
                No problems have been detected in workspace
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Real-time syntax validation is clean. Ready for complexity analysis.
              </p>
            </div>
          ) : filteredProblems.length === 0 ? (
            /* No matching filter results */
            <div className="flex flex-col items-center justify-center h-full py-4 text-center text-slate-500">
              <p className="text-xs">No problems match the current filter or search criteria.</p>
              <button
                onClick={() => {
                  setFilter('all');
                  setSearchQuery('');
                }}
                className="mt-1 text-[11px] text-cyan-400 hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            /* Problem Rows */
            filteredProblems.map((problem) => {
              const isSelected = selectedProblemId === problem.id;
              const isError = problem.severity === 'error';

              return (
                <div
                  key={problem.id}
                  onClick={() => onSelectProblem(problem)}
                  className={`group flex items-start gap-2.5 px-3 py-2 rounded-lg border transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? isError
                        ? 'bg-red-500/15 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                        : 'bg-amber-500/15 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                      : isError
                      ? 'bg-red-950/20 border-red-500/20 hover:bg-red-900/30 hover:border-red-400/40'
                      : 'bg-amber-950/20 border-amber-500/20 hover:bg-amber-900/30 hover:border-amber-400/40'
                  }`}
                  title="Click to jump to line in editor"
                >
                  {/* Severity Icon */}
                  <div className="shrink-0 mt-0.5">
                    {isError ? (
                      <XCircle className="w-3.5 h-3.5 text-red-400 drop-shadow-[0_0_6px_rgba(239,68,68,0.6)]" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 drop-shadow-[0_0_6px_rgba(245,158,11,0.6)]" />
                    )}
                  </div>

                  {/* Message & Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      {/* Main Message */}
                      <span className={`text-xs font-semibold leading-relaxed ${isError ? 'text-red-200' : 'text-amber-200'}`}>
                        {problem.message}
                      </span>

                      {/* Rule / Source Tag */}
                      {problem.codeRule && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/40 text-slate-400 border border-white/5 font-mono">
                          {problem.codeRule}
                        </span>
                      )}
                    </div>

                    {/* Suggestion / Tip if available */}
                    {problem.suggestion && (
                      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                        <Sparkles className="w-3 h-3 text-cyan-400 shrink-0" />
                        <span className="text-cyan-300/90">{problem.suggestion}</span>
                      </div>
                    )}
                  </div>

                  {/* Location & Jump Button */}
                  <div className="shrink-0 flex items-center gap-2 text-right">
                    <span className="text-[11px] font-mono text-slate-400 group-hover:text-cyan-300 transition-colors bg-black/40 px-2 py-0.5 rounded border border-white/5">
                      {problem.filename || filename} [{problem.line}, {problem.column}]
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-cyan-400 transition-colors opacity-0 group-hover:opacity-100" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
