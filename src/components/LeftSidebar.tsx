import React, { useState } from 'react';
import { 
  Clock, 
  UploadCloud, 
  Camera, 
  Bot, 
  Sparkles, 
  Layers, 
  BookOpen, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck,
  Zap,
  FolderClock
} from 'lucide-react';

interface LeftSidebarProps {
  onOpenHistory: () => void;
  onOpenUpload: () => void;
  onOpenCamera: () => void;
  onOpenChat: () => void;
  onOpenDocs: () => void;
  onOpenPresets: () => void;
  historyCount: number;
  isEngineBusy?: boolean;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  onOpenHistory,
  onOpenUpload,
  onOpenCamera,
  onOpenChat,
  onOpenDocs,
  onOpenPresets,
  historyCount,
  isEngineBusy = false,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  return (
    <aside 
      className={`relative z-30 shrink-0 h-full flex flex-col justify-between bg-[#13131F]/95 backdrop-blur-xl border-r border-white/10 transition-all duration-300 select-none ${
        isExpanded ? 'w-56' : 'w-16'
      }`}
      aria-label="Workspace Utilities Column"
    >
      {/* Top Utilities Navigation */}
      <div className="flex flex-col p-2 space-y-2">
        
        {/* Toggle Expand / Collapse Button */}
        <div className="flex items-center justify-between px-1 py-1.5 border-b border-white/5 mb-1">
          {isExpanded && (
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 pl-2">
              Utilities
            </span>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer mx-auto"
            title={isExpanded ? 'Collapse Sidebar' : 'Expand Sidebar'}
          >
            {isExpanded ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {/* 1. History Vault Button */}
        <button
          onClick={onOpenHistory}
          className={`relative group flex items-center gap-3 p-2.5 rounded-xl transition-all duration-200 cursor-pointer ${
            isExpanded ? 'w-full' : 'justify-center'
          } bg-slate-900/60 hover:bg-cyan-500/10 border border-white/5 hover:border-cyan-500/30 text-slate-300 hover:text-cyan-300`}
          title="Analysis History Vault (Search past runs)"
        >
          <div className="relative flex items-center justify-center">
            <Clock className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
            {historyCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-cyan-500 text-[9px] font-mono font-bold text-slate-950 flex items-center justify-center shadow-[0_0_8px_rgba(6,182,212,0.6)]">
                {historyCount}
              </span>
            )}
          </div>
          {isExpanded && (
            <div className="flex flex-col text-left overflow-hidden">
              <span className="text-xs font-bold font-mono text-white group-hover:text-cyan-300 truncate">
                History Vault
              </span>
              <span className="text-[10px] text-slate-500 font-mono truncate">
                {historyCount} past benchmarks
              </span>
            </div>
          )}
        </button>

        {/* 2. Upload File / OCR Dropzone Button */}
        <button
          onClick={onOpenUpload}
          className={`group flex items-center gap-3 p-2.5 rounded-xl transition-all duration-200 cursor-pointer ${
            isExpanded ? 'w-full' : 'justify-center'
          } bg-slate-900/60 hover:bg-purple-500/10 border border-white/5 hover:border-purple-500/30 text-slate-300 hover:text-purple-300`}
          title="Upload Source File or Image (.py, .js, .cpp, .java)"
        >
          <UploadCloud className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
          {isExpanded && (
            <div className="flex flex-col text-left overflow-hidden">
              <span className="text-xs font-bold font-mono text-white group-hover:text-purple-300 truncate">
                Upload File / OCR
              </span>
              <span className="text-[10px] text-slate-500 font-mono truncate">
                .py, .js, .cpp, images
              </span>
            </div>
          )}
        </button>

        {/* 3. Camera Scanner OCR Button */}
        <button
          onClick={onOpenCamera}
          className={`group flex items-center gap-3 p-2.5 rounded-xl transition-all duration-200 cursor-pointer ${
            isExpanded ? 'w-full' : 'justify-center'
          } bg-slate-900/60 hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 text-slate-300 hover:text-emerald-300`}
          title="Scan Physical Code Snippet (Front/Back Camera)"
        >
          <Camera className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
          {isExpanded && (
            <div className="flex flex-col text-left overflow-hidden">
              <span className="text-xs font-bold font-mono text-white group-hover:text-emerald-300 truncate">
                Camera Scanner
              </span>
              <span className="text-[10px] text-slate-500 font-mono truncate">
                Front/Back Lens OCR
              </span>
            </div>
          )}
        </button>

        {/* 4. AI Assistant Drawer Button */}
        <button
          onClick={onOpenChat}
          className={`relative group flex items-center gap-3 p-2.5 rounded-xl transition-all duration-200 cursor-pointer ${
            isExpanded ? 'w-full' : 'justify-center'
          } bg-gradient-to-r from-cyan-500/10 to-purple-500/10 hover:from-cyan-500/20 hover:to-purple-500/20 border border-cyan-500/30 hover:border-cyan-400/50 text-slate-200 hover:text-white shadow-[0_0_15px_rgba(6,182,212,0.15)]`}
          title="BugBuster AI Assistant (Context-aware refactoring)"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
            <Sparkles className="w-2.5 h-2.5 text-purple-400 absolute -top-1 -right-1 animate-pulse" />
          </div>
          {isExpanded && (
            <div className="flex flex-col text-left overflow-hidden">
              <span className="text-xs font-bold font-mono text-white group-hover:text-cyan-300 truncate flex items-center gap-1.5">
                <span>AI Co-Pilot</span>
                <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[9px]">
                  NEW
                </span>
              </span>
              <span className="text-[10px] text-cyan-400/80 font-mono truncate">
                Live refactor & Q&A
              </span>
            </div>
          )}
        </button>

        {/* Divider */}
        <div className="h-px bg-white/10 my-1 mx-1" />

        {/* 5. Algorithm Presets Library */}
        <button
          onClick={onOpenPresets}
          className={`group flex items-center gap-3 p-2.5 rounded-xl transition-all duration-200 cursor-pointer ${
            isExpanded ? 'w-full' : 'justify-center'
          } bg-slate-900/60 hover:bg-white/5 border border-white/5 hover:border-white/20 text-slate-300 hover:text-white`}
          title="Algorithm Presets & Benchmarks"
        >
          <Layers className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
          {isExpanded && (
            <div className="flex flex-col text-left overflow-hidden">
              <span className="text-xs font-bold font-mono text-white truncate">
                Algorithm Presets
              </span>
              <span className="text-[10px] text-slate-500 font-mono truncate">
                O(1) to O(2ⁿ) samples
              </span>
            </div>
          )}
        </button>

        {/* 6. Big-O Guide & Documentation */}
        <button
          onClick={onOpenDocs}
          className={`group flex items-center gap-3 p-2.5 rounded-xl transition-all duration-200 cursor-pointer ${
            isExpanded ? 'w-full' : 'justify-center'
          } bg-slate-900/60 hover:bg-white/5 border border-white/5 hover:border-white/20 text-slate-300 hover:text-white`}
          title="Big-O Complexity Cheat Sheet & Docs"
        >
          <BookOpen className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-transform" />
          {isExpanded && (
            <div className="flex flex-col text-left overflow-hidden">
              <span className="text-xs font-bold font-mono text-white truncate">
                Complexity Guide
              </span>
              <span className="text-[10px] text-slate-500 font-mono truncate">
                Big-O rules & formulas
              </span>
            </div>
          )}
        </button>

      </div>

      {/* Bottom Status & Engine Indicator */}
      <div className="p-2 border-t border-white/10 bg-slate-950/40">
        <div className={`flex items-center gap-2.5 p-2 rounded-xl bg-slate-900/80 border border-white/5 ${
          isExpanded ? '' : 'justify-center'
        }`}>
          <div className="relative flex items-center justify-center">
            <span className={`w-2.5 h-2.5 rounded-full ${
              isEngineBusy ? 'bg-amber-400 animate-ping' : 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
            }`} />
            <span className={`w-2 h-2 rounded-full absolute ${
              isEngineBusy ? 'bg-amber-500' : 'bg-emerald-500'
            }`} />
          </div>
          {isExpanded && (
            <div className="flex flex-col overflow-hidden">
              <span className="text-[11px] font-mono font-bold text-slate-200 truncate">
                {isEngineBusy ? 'Analyzing...' : 'AI Engine Ready'}
              </span>
              <span className="text-[9px] font-mono text-emerald-400 truncate">
                AST v2.4 Online
              </span>
            </div>
          )}
        </div>
      </div>

    </aside>
  );
};
