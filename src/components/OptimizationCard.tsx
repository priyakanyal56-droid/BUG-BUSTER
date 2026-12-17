import React, { useState } from 'react';
import { OptimizationSuggestion } from '../types/analyzer';
import { 
  Sparkles, 
  Lightbulb, 
  Zap, 
  Check, 
  Copy, 
  CheckCircle2, 
  ArrowRight,
  TrendingDown,
  Layers,
  Maximize2,
  Minimize2,
  AlertTriangle
} from 'lucide-react';

interface OptimizationCardProps {
  suggestion: OptimizationSuggestion | null;
  onApplyOptimization: (snippet: string) => void;
  isAnalyzing: boolean;
  isEnlarged?: boolean;
  onToggleEnlarge?: () => void;
}

export const OptimizationCard: React.FC<OptimizationCardProps> = ({
  suggestion,
  onApplyOptimization,
  isAnalyzing,
  isEnlarged,
  onToggleEnlarge,
}) => {
  const [applied, setApplied] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isAnalyzing) {
    return (
      <div className="p-4 rounded-xl bg-[#13131F]/80 border border-white/10 backdrop-blur-md animate-pulse">
        <div className="w-36 h-4 bg-slate-800 rounded mb-2" />
        <div className="w-full h-16 bg-slate-800/40 rounded-lg" />
      </div>
    );
  }

  if (!suggestion) return null;

  const handleApply = () => {
    onApplyOptimization(suggestion.optimizedSnippet);
    setApplied(true);
    setTimeout(() => setApplied(false), 2500);
  };

  const handleCopyOptimized = async () => {
    try {
      await navigator.clipboard.writeText(suggestion.optimizedSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="rounded-xl bg-[#13131F]/90 border border-purple-500/30 backdrop-blur-md p-4 transition-all hover:border-purple-500/50 shadow-lg">
      
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-[0_0_10px_rgba(168,85,247,0.3)]">
            <Sparkles className="w-4 h-4 text-cyan-300 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
                <span>Gemini Code Optimization</span>
              </h4>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Gemini 3.8 Flash
              </span>
              {suggestion.speedupBadge && (
                <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {suggestion.speedupBadge}
                </span>
              )}
            </div>
            <p className="text-[10px] text-purple-300 font-mono mt-0.5">
              {suggestion.expectedImprovement || 'Algorithmic Optimization'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleApply}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
              applied
                ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)] active:scale-95 border border-purple-400/40'
            }`}
            title="Replace code in editor with Gemini optimized solution"
          >
            {applied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Zap className="w-3.5 h-3.5 text-yellow-300" />}
            <span>{applied ? 'Applied to Editor!' : 'Apply Fix'}</span>
          </button>

          {/* Enlarge / Fullscreen (Maximize / Minimize) Button */}
          {onToggleEnlarge && (
            <button
              onClick={onToggleEnlarge}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-purple-300 border border-white/10 transition-colors cursor-pointer"
              title={isEnlarged ? "Restore View" : "Maximize / Fullscreen Suggestions"}
            >
              {isEnlarged ? <Minimize2 className="w-3.5 h-3.5 text-cyan-400" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Title & Bullet list of actionable suggestions */}
      <div className="space-y-1.5 mb-3 font-mono text-xs text-slate-200">
        {suggestion.title && (
          <div className="text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            <span>{suggestion.title}</span>
          </div>
        )}
        <div className="p-2 rounded-lg bg-slate-950/70 border border-purple-500/20 flex items-start gap-2">
          <span className="text-cyan-400 font-bold shrink-0 mt-0.5">→</span>
          <span className="text-[11px] leading-relaxed">
            <strong className="text-cyan-300">Recommendation: </strong>
            {suggestion.recommendation}
          </span>
        </div>

        <div className="p-2 rounded-lg bg-slate-950/70 border border-white/5 flex items-start gap-2">
          <span className="text-purple-400 font-bold shrink-0 mt-0.5">→</span>
          <span className="text-[11px] leading-relaxed text-slate-300">
            <strong className="text-purple-300">Bottleneck: </strong>
            {suggestion.bottleneck}
          </span>
        </div>
      </div>

      {/* Code Diff Display */}
      {isEnlarged ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
          {/* Original Snippet */}
          <div className="rounded-xl bg-slate-950/90 border border-rose-500/30 overflow-hidden">
            <div className="px-3 py-1.5 bg-rose-950/40 border-b border-rose-500/20 flex items-center justify-between text-[10px] text-rose-300">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                <span>Original Code Bottleneck</span>
              </span>
            </div>
            <pre className="p-3 text-[11px] text-rose-200/90 overflow-x-auto leading-relaxed scrollbar-thin max-h-80">
              <code>{suggestion.originalSnippet || '// Current implementation with quadratic loop nesting'}</code>
            </pre>
          </div>

          {/* Optimized Snippet */}
          <div className="rounded-xl bg-slate-950/90 border border-emerald-500/30 overflow-hidden">
            <div className="px-3 py-1.5 bg-emerald-950/40 border-b border-emerald-500/20 flex items-center justify-between text-[10px] text-emerald-300">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Gemini Optimized Replacement</span>
              </span>
              <button
                onClick={handleCopyOptimized}
                className="flex items-center gap-1 hover:text-white cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="p-3 text-[11px] text-emerald-200 overflow-x-auto leading-relaxed scrollbar-thin max-h-80">
              <code>{suggestion.optimizedSnippet}</code>
            </pre>
          </div>
        </div>
      ) : (
        /* Compact Code Diff Box showing Original & Optimized */
        <div className="space-y-2 font-mono text-xs">
          {suggestion.originalSnippet && suggestion.originalSnippet !== suggestion.optimizedSnippet && (
            <div className="rounded-lg bg-slate-950/90 border border-rose-500/20 overflow-hidden">
              <div className="px-3 py-1 bg-rose-950/30 border-b border-rose-500/10 flex items-center justify-between text-[9px] text-rose-300">
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                  <span>Identified Bottleneck (Input Code)</span>
                </span>
              </div>
              <pre className="p-2 text-[10px] text-rose-200/80 overflow-x-auto leading-relaxed scrollbar-thin max-h-20">
                <code>{suggestion.originalSnippet}</code>
              </pre>
            </div>
          )}

          <div className="rounded-lg bg-slate-950/90 border border-emerald-500/30 overflow-hidden">
            <div className="px-3 py-1.5 bg-emerald-950/40 border-b border-emerald-500/20 flex items-center justify-between text-[10px] text-emerald-300">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Gemini Optimized Replacement</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyOptimized}
                  className="flex items-center gap-1 hover:text-white cursor-pointer"
                  title="Copy optimized code"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
            <pre className="p-2.5 text-[11px] text-emerald-200 overflow-x-auto leading-relaxed scrollbar-thin max-h-40">
              <code>{suggestion.optimizedSnippet}</code>
            </pre>
          </div>
        </div>
      )}

      {isEnlarged && suggestion.explanation && (
        <div className="mt-3 p-3 rounded-xl bg-purple-950/30 border border-purple-500/30 text-xs font-mono text-slate-300">
          <span className="text-purple-300 font-bold">Algorithmic Explanation: </span>
          <span>{suggestion.explanation}</span>
        </div>
      )}

    </div>
  );
};
