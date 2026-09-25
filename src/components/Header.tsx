import React from 'react';
import { Cpu, Sparkles, BookOpen, Layers, ShieldCheck, Zap } from 'lucide-react';

interface HeaderProps {
  onOpenDocs: () => void;
  onOpenPro: () => void;
  onSelectPresetMenu: () => void;
  isEngineBusy?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenDocs,
  onOpenPro,
  onSelectPresetMenu,
  isEngineBusy = false,
}) => {
  return (
    <header className="relative z-20 w-full border-b border-white/10 bg-[#05070D]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Zone 1: Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500/20 via-purple-600/20 to-transparent border border-cyan-500/40 shadow-[0_0_15px_rgba(0,240,255,0.25)]">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <div className="absolute -inset-0.5 rounded-lg bg-cyan-400/20 blur-[3px] -z-10" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold tracking-tight text-white font-sans">
              Complexity<span className="text-cyan-400">X</span>
            </span>
            <span className="hidden sm:inline-block text-[11px] font-mono uppercase tracking-widest text-slate-400">
              v2.4
            </span>
          </div>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          <button
            onClick={onSelectPresetMenu}
            className="flex items-center gap-1.5 hover:text-cyan-300 transition-colors cursor-pointer"
          >
            <Layers className="w-4 h-4 text-cyan-400/80" />
            <span>Algorithms</span>
          </button>

          <button
            onClick={onOpenDocs}
            className="flex items-center gap-1.5 hover:text-cyan-300 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-purple-400/80" />
            <span>Big-O Docs</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/5">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isEngineBusy ? 'bg-amber-400' : 'bg-emerald-400'} opacity-75`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isEngineBusy ? 'bg-amber-400' : 'bg-emerald-500'}`} />
            </span>
            <span className={isEngineBusy ? 'text-amber-300' : 'text-emerald-300'}>
              {isEngineBusy ? 'Profiling Engine Active' : 'AI Engine Ready'}
            </span>
          </div>
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenDocs}
            className="md:hidden p-2 text-slate-300 hover:text-white rounded-lg border border-white/10 hover:bg-white/5 transition-colors"
            title="Documentation"
          >
            <BookOpen className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenPro}
            className="group relative inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-white rounded-lg bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 shadow-[0_0_20px_rgba(0,240,255,0.3)] hover:shadow-[0_0_25px_rgba(168,85,247,0.5)] transition-all duration-200 cursor-pointer active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-200 group-hover:rotate-12 transition-transform" />
            <span>Upgrade Pro</span>
            <span className="hidden sm:inline-block px-1 py-0.2 text-[9px] bg-white/20 rounded font-mono uppercase tracking-wider">
              PRO
            </span>
          </button>
        </div>

      </div>
    </header>
  );
};
