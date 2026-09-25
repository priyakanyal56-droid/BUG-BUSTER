import React from 'react';
import { AnalysisResult } from '../types/analyzer';
import { Clock, HardDrive, Zap, TrendingUp, AlertTriangle, Maximize2, Minimize2, ShieldCheck, Cpu } from 'lucide-react';

interface MetricsCardsProps {
  result: AnalysisResult | null;
  isAnalyzing: boolean;
  isEnlarged?: boolean;
  onToggleEnlarge?: () => void;
}

export const MetricsCards: React.FC<MetricsCardsProps> = ({ 
  result, 
  isAnalyzing,
  isEnlarged,
  onToggleEnlarge,
}) => {
  if (!result || isAnalyzing) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between pb-0.5 px-0.5">
          <div className="w-32 h-3 bg-slate-800 rounded animate-pulse" />
          {onToggleEnlarge && (
            <button
              onClick={onToggleEnlarge}
              className="p-1 rounded-lg bg-slate-900 text-slate-500 border border-white/10"
            >
              {isEnlarged ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-[#13131F]/80 border border-white/10 backdrop-blur-md animate-pulse h-28 flex flex-col justify-between"
            >
              <div className="w-20 h-3 bg-slate-800 rounded" />
              <div className="w-24 h-7 bg-slate-800 rounded" />
              <div className="w-full h-2 bg-slate-800/60 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Determine Time Complexity Severity Color
  const timeComplexity = result.timeComplexity.worstCase;
  const isLow = timeComplexity === 'O(1)' || timeComplexity === 'O(log N)';
  const isMedium = timeComplexity === 'O(N)' || timeComplexity === 'O(N log N)';
  
  // Severity badges: Green for low, Yellow for medium, Red for high
  const timeBadge = isLow
    ? {
        text: 'LOW COMPLEXITY',
        color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/40 shadow-[0_0_12px_rgba(52,211,153,0.3)]',
        metricColor: 'text-emerald-300',
      }
    : isMedium
    ? {
        text: 'MEDIUM OVERHEAD',
        color: 'text-amber-400 bg-amber-500/10 border-amber-500/40 shadow-[0_0_12px_rgba(251,191,36,0.3)]',
        metricColor: 'text-amber-300',
      }
    : {
        text: 'HIGH BOTTLENECK',
        color: 'text-rose-400 bg-rose-500/10 border-rose-500/40 shadow-[0_0_12px_rgba(244,63,94,0.3)]',
        metricColor: 'text-rose-300',
      };

  // Space Complexity impact
  const spaceImpact = result.spaceComplexity.impactScore;
  const spaceColor =
    spaceImpact === 'Minimal'
      ? 'text-cyan-400 bg-cyan-500/10 border-cyan-500/40'
      : spaceImpact === 'Moderate'
      ? 'text-indigo-400 bg-indigo-500/10 border-indigo-500/40'
      : 'text-purple-400 bg-purple-500/10 border-purple-500/40';

  return (
    <div className="flex flex-col gap-2">
      {/* Panel Header with Enlarge / Fullscreen Button */}
      <div className="flex items-center justify-between pb-0.5 px-1">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
            Complexity Diagnostics
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
            Big-O Proofs
          </span>
        </div>
        {onToggleEnlarge && (
          <button
            onClick={onToggleEnlarge}
            className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-cyan-300 border border-white/10 transition-colors cursor-pointer"
            title={isEnlarged ? "Restore View" : "Maximize Complexity Panel"}
          >
            {isEnlarged ? <Minimize2 className="w-3.5 h-3.5 text-cyan-400" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        
        {/* ⏱ TIME COMPLEXITY CARD */}
        <div className="relative p-4 rounded-xl bg-[#13131F]/90 border border-white/10 backdrop-blur-md transition-all hover:border-cyan-500/40 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Time Complexity</span>
            </div>
            <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full border ${timeBadge.color}`}>
              {timeBadge.text}
            </span>
          </div>

          <div className="my-1">
            <div className={`text-2xl sm:text-3xl font-extrabold font-mono tracking-tight ${timeBadge.metricColor} flex items-baseline gap-2`}>
              <span>{result.timeComplexity.worstCase.toLowerCase()}</span>
              <span className="text-[11px] font-normal text-slate-400">Worst Case</span>
            </div>
            <div className="flex items-center gap-2 mt-1 text-[11px] font-mono text-slate-400">
              <span>Best: <strong className="text-slate-300">{result.timeComplexity.bestCase.toLowerCase()}</strong></span>
              <span>·</span>
              <span>Avg: <strong className="text-slate-300">{result.timeComplexity.averageCase.toLowerCase()}</strong></span>
            </div>
          </div>

          <div className="pt-2 border-t border-white/5 text-[10px] text-slate-400 truncate">
            {result.timeComplexity.summary}
          </div>

          {isEnlarged && (
            <div className="mt-3 pt-3 border-t border-white/10 space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Mathematical Formula:</span>
                <span className="text-cyan-300 font-bold">{result.timeComplexity.formula || 'T(n) = c · f(n)'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Asymptotic Level:</span>
                <span className="capitalize font-semibold text-white">{result.timeComplexity.level}</span>
              </div>
            </div>
          )}
        </div>

        {/* 💾 SPACE COMPLEXITY CARD */}
        <div className="relative p-4 rounded-xl bg-[#13131F]/90 border border-white/10 backdrop-blur-md transition-all hover:border-purple-500/40 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <HardDrive className="w-3.5 h-3.5 text-purple-400" />
              <span>Space Complexity</span>
            </div>
            <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full border ${spaceColor}`}>
              {spaceImpact} Impact
            </span>
          </div>

          <div className="my-1">
            <div className="text-2xl sm:text-3xl font-extrabold font-mono tracking-tight text-white flex items-baseline gap-2">
              <span>{result.spaceComplexity.complexity.toLowerCase()}</span>
              <span className="text-[11px] font-normal text-slate-400">RAM Bound</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] font-mono text-slate-400">
              <span className="truncate">{result.spaceComplexity.memoryType}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-white/5 text-[10px] text-slate-400 truncate">
            Stack: {result.spaceComplexity.stackDepth}
          </div>

          {isEnlarged && (
            <div className="mt-3 pt-3 border-t border-white/10 space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Auxiliary Allocations:</span>
                <span className="text-purple-300 font-bold">{result.spaceComplexity.auxiliarySpace || 'O(1) stack frame'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Call-Stack Recursion Depth:</span>
                <span className="font-semibold text-white">{result.spaceComplexity.stackDepth}</span>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
