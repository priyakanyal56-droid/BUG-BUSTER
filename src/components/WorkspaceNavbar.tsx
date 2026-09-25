import React, { useState, useRef } from 'react';
import { 
  Bug, 
  Clock, 
  Upload, 
  Camera, 
  Share2, 
  Lock, 
  User, 
  LogOut, 
  FolderOpen, 
  Download, 
  Plus, 
  Sparkles, 
  ChevronDown, 
  Check, 
  ArrowLeft,
  FileCode,
  Settings,
  HelpCircle,
  Bot
} from 'lucide-react';
import { AppUser } from '../services/firebaseAuth';
import { CodePreset } from '../types/analyzer';
import { PRESETS } from '../data/presets';

interface WorkspaceNavbarProps {
  onOpenHistory: () => void;
  onOpenCamera: () => void;
  onFileUpload: (file: File) => void;
  onOpenAuth: () => void;
  onOpenDocs: () => void;
  onOpenChat: () => void;
  onOpenPro?: () => void;
  onNavigateHome: () => void;
  currentUser: AppUser | null;
  onSignOut: () => void;
  onNewFile: () => void;
  onSaveFile: () => void;
  onExportCode: () => void;
  onSelectPreset: (preset: CodePreset) => void;
  filename: string;
  code: string;
}

export const WorkspaceNavbar: React.FC<WorkspaceNavbarProps> = ({
  onOpenHistory,
  onOpenCamera,
  onFileUpload,
  onOpenAuth,
  onOpenDocs,
  onOpenChat,
  onOpenPro,
  onNavigateHome,
  currentUser,
  onSignOut,
  onNewFile,
  onSaveFile,
  onExportCode,
  onSelectPreset,
  filename,
  code,
}) => {
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const [examplesMenuOpen, setExamplesMenuOpen] = useState(false);
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);
  const [shared, setShared] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(
        `https://bugbuster.ai/share?code=${encodeURIComponent(code.substring(0, 300))}`
      );
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // Fallback
    }
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileUpload(e.target.files[0]);
    }
    // reset
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-14 bg-[#13131F]/90 border-b border-white/10 backdrop-blur-xl flex items-center px-4 justify-between select-none">
      
      {/* 🔴 Hidden File Input for .py, .js, .cpp or Images */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={onFileInputChange}
        accept=".py,.js,.ts,.cpp,.c,.java,.txt,image/*"
        className="hidden"
      />

      {/* LEFT ZONE: Logo & Brand */}
      <div className="flex items-center gap-3">
        {/* Return to Home / Landing */}
        <button
          onClick={onNavigateHome}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          title="Back to Landing Page"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        {/* Brand Lockup */}
        <div 
          onClick={onNavigateHome}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="relative flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-600/20 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.3)]">
            <Bug className="w-4 h-4 text-cyan-400 group-hover:rotate-12 transition-transform" />
          </div>
          <span className="text-base font-black tracking-tight text-white font-sans hidden sm:inline">
            Bug<span className="text-cyan-400">Buster</span>
          </span>
          <span className="hidden md:inline px-1.5 py-0.5 rounded text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
            PRO
          </span>
        </div>
      </div>

      {/* CENTER ZONE: File, Examples, Settings Menus */}
      <div className="hidden lg:flex items-center gap-2 text-xs font-medium text-slate-300">
        
        {/* File Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setFileMenuOpen(!fileMenuOpen);
              setExamplesMenuOpen(false);
              setSettingsMenuOpen(false);
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
          >
            <span>File</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {fileMenuOpen && (
            <div 
              className="absolute left-0 mt-1 w-44 rounded-xl bg-[#13131F] border border-white/10 shadow-2xl p-1 z-50 font-mono text-xs text-slate-300"
              onMouseLeave={() => setFileMenuOpen(false)}
            >
              <button
                onClick={() => {
                  onNewFile();
                  setFileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 hover:text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-cyan-400" />
                <span>New File</span>
              </button>
              <button
                onClick={() => {
                  onSaveFile();
                  setFileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 hover:text-white cursor-pointer"
              >
                <FolderOpen className="w-3.5 h-3.5 text-purple-400" />
                <span>Save Analysis</span>
              </button>
              <button
                onClick={() => {
                  onExportCode();
                  setFileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 hover:text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Export ({filename})</span>
              </button>
            </div>
          )}
        </div>

        {/* Examples Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setExamplesMenuOpen(!examplesMenuOpen);
              setFileMenuOpen(false);
              setSettingsMenuOpen(false);
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
          >
            <span>Examples</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {examplesMenuOpen && (
            <div 
              className="absolute left-0 mt-1 w-56 rounded-xl bg-[#13131F] border border-white/10 shadow-2xl p-1 z-50 font-mono text-xs text-slate-300"
              onMouseLeave={() => setExamplesMenuOpen(false)}
            >
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => {
                    onSelectPreset(preset);
                    setExamplesMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/5 hover:text-white cursor-pointer"
                >
                  <span className="truncate">{preset.name}</span>
                  <span className="text-[10px] text-cyan-400 font-bold">{preset.complexityLabel}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Settings / Docs */}
        <button
          onClick={onOpenDocs}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-md hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
        >
          <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          <span>Big-O Docs</span>
        </button>
      </div>

      {/* RIGHT ZONE: Plans Badges, AI Assistant, Firebase Auth & Share Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Plans Indicators: Free Plan & Upgrade to Pro — ₹500 */}
        <div className="hidden lg:flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-white/5 border border-white/10 text-slate-300">
            Free Plan
          </span>
          <button
            onClick={onOpenPro}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-gradient-to-r from-amber-500/20 via-purple-500/20 to-purple-600/20 hover:from-amber-500/30 hover:to-purple-600/30 border border-amber-500/40 text-amber-300 hover:text-white shadow-[0_0_12px_rgba(245,158,11,0.25)] transition-all cursor-pointer active:scale-95"
            title="Upgrade to Pro Plan — ₹500"
          >
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Upgrade to Pro — ₹500</span>
          </button>
        </div>

        {/* 🤖 AI Assistant Toggle Button */}
        <button
          onClick={onOpenChat}
          className="relative group flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600/30 via-cyan-500/20 to-purple-600/30 hover:from-purple-600/40 hover:to-cyan-500/30 border border-purple-500/50 hover:border-cyan-400/80 text-white text-xs font-mono font-bold shadow-[0_0_15px_rgba(168,85,247,0.3)] hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] transition-all cursor-pointer active:scale-95"
          title="Open Integrated AI Assistant Chatbot"
        >
          <span className="text-sm">🤖</span>
          <span>AI Assistant</span>
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse ml-0.5" />
        </button>

        {/* Share Button */}
        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 text-xs font-mono transition-colors cursor-pointer"
          title="Share Analysis Report or Copy URL"
        >
          {shared ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{shared ? 'Copied' : 'Share'}</span>
        </button>

        {/* Firebase Authentication Button / Profile */}
        {currentUser ? (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-900 border border-cyan-500/30 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-cyan-300 font-semibold max-w-[100px] sm:max-w-[130px] truncate">
                {currentUser.displayName || currentUser.email}
              </span>
            </div>
            <button
              onClick={onSignOut}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900/90 border border-[#06B6D4] shadow-[0_0_15px_rgba(6,182,212,0.4)] text-cyan-300 hover:text-white text-xs font-mono transition-all cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Login / Sign-Up</span>
          </button>
        )}
      </div>

    </header>
  );
};
