import React from 'react';
import { Activity, Cpu, Check, Terminal } from 'lucide-react';

interface StatusBarProps {
  benchmarkTicker?: string;
  language: string;
  isAnalyzing: boolean;
  cursorPos: { line: number; col: number };
  errorCount?: number;
  warningCount?: number;
  onToggleProblems?: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  benchmarkTicker = 'STATUS: n=10 (0.001s) | n=100 (0.05s) | n=1000 (0.62s)',
  language,
  isAnalyzing,
  cursorPos,
  errorCount = 0,
  warningCount = 0,
  onToggleProblems,
}) => {
  return (
    <footer className="fixed bottom-0 left-0 right-0 z-40 h-8 bg-[#0D0D18] border-t border-white/10 px-4 flex items-center justify-between text-[11px] font-mono select-none text-slate-400">
      
      {/* Left: Live Benchmark Ticker */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5 text-cyan-400 font-bold shrink-0">
          <Terminal className="w-3.5 h-3.5" />
        </div>
        <span className={`${isAnalyzing ? 'text-amber-300 animate-pulse' : 'text-slate-300'} font-semibold truncate`}>
          {isAnalyzing ? 'RUNNING BENCHMARK SIMULATION...' : benchmarkTicker}
        </span>
      </div>

      {/* Right: Environment telemetry & Problems Counter */}
      <div className="hidden sm:flex items-center gap-3.5 shrink-0 text-slate-500">
        {onToggleProblems && (
          <button
            onClick={onToggleProblems}
            className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
            title="Toggle Problems / Error Panel"
          >
            {errorCount === 0 && warningCount === 0 ? (
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>0 Problems</span>
              </span>
            ) : (
              <span className="flex items-center gap-2 font-bold">
                {errorCount > 0 && (
                  <span className="flex items-center gap-1 text-red-400">
                    <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                    <span>{errorCount}</span>
                  </span>
                )}
                {warningCount > 0 && (
                  <span className="flex items-center gap-1 text-amber-400">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <span>{warningCount}</span>
                  </span>
                )}
              </span>
            )}
          </button>
        )}

        <span>·</span>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          <span className="text-slate-400">BugBuster Engine</span>
        </div>
        <span>·</span>
        <span>Line {cursorPos.line}, Col {cursorPos.col}</span>
        <span>·</span>
        <span className="uppercase text-slate-400 font-bold">{language}</span>
        <span>·</span>
        <span>UTF-8</span>
      </div>

    </footer>
  );
};
