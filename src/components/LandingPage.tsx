import React from 'react';
import { 
  Bug, 
  ArrowRight, 
  Zap, 
  ShieldCheck, 
  Terminal, 
  Layers, 
  Clock, 
  HardDrive, 
  Camera, 
  FileCode2, 
  CheckCircle2, 
  Sparkles,
  Lock,
  User,
  LogOut
} from 'lucide-react';
import { AppUser } from '../services/firebaseAuth';

interface LandingPageProps {
  onNavigateToAnalyzer: () => void;
  onOpenDocs: () => void;
  onOpenAuth: () => void;
  onOpenPro?: () => void;
  currentUser: AppUser | null;
  onSignOut: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigateToAnalyzer,
  onOpenDocs,
  onOpenAuth,
  onOpenPro,
  currentUser,
  onSignOut,
}) => {
  return (
    <div className="relative z-10 min-h-screen flex flex-col justify-between">
      
      {/* 🟢 TOP BAR */}
      <header className="w-full border-b border-white/10 bg-[#0A0A1A]/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500/20 via-purple-600/20 to-transparent border border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
              <Bug className="w-5 h-5 text-cyan-400" />
              <div className="absolute -inset-0.5 rounded-lg bg-cyan-400/20 blur-[3px] -z-10" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-black tracking-tight text-white font-sans">
                Bug<span className="text-cyan-400">Buster</span>
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-purple-400 px-1.5 py-0.5 rounded bg-purple-500/10 border border-purple-500/20">
                AI SaaS
              </span>
            </div>
          </div>

          {/* Navigation links (Features link removed as requested; Pricing, Documentation, Benchmarks retained) */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <button 
              onClick={onOpenPro} 
              className="hover:text-cyan-300 transition-colors cursor-pointer"
            >
              Pricing
            </button>
            <button 
              onClick={onOpenDocs} 
              className="hover:text-cyan-300 transition-colors cursor-pointer"
            >
              Documentation
            </button>
            <a href="#benchmarks" className="hover:text-cyan-300 transition-colors">
              Benchmarks
            </a>
          </nav>

          {/* Top Right Navigation Controls: Plans Badges & Glowing Neon Login Button */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Plans Badge: Free Plan badge next to Upgrade to Pro — ₹500 badge */}
            <div className="flex items-center gap-1.5">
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

            {/* Auth Controls: Glowing Neon Box Border around Login / Sign-Up */}
            {currentUser ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center text-[10px] font-bold text-white">
                    {currentUser.displayName?.charAt(0) || 'U'}
                  </div>
                  <span className="text-slate-200 hidden sm:inline">
                    {currentUser.displayName || currentUser.email}
                  </span>
                </div>
                <button
                  onClick={onSignOut}
                  className="p-2 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-slate-900/90 border border-[#06B6D4] shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:bg-[#06B6D4]/10 transition-all cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-[#06B6D4]" />
                <span>Login / Sign-Up</span>
              </button>
            )}
          </div>

        </div>
      </header>

      {/* 🚀 HERO SECTION WITH TOP RIGHT CTA BOX */}
      <section className="relative px-4 sm:px-6 lg:px-8 pt-12 pb-16 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Headlines & Story */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/40 border border-cyan-500/40 text-cyan-300 text-xs font-mono backdrop-blur-md shadow-[0_0_15px_rgba(6,182,212,0.2)]">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Next-Gen Algorithmic Profiler & Complexity Engine</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.1] [text-wrap:balance]">
              Eliminate Slow Code with{' '}
              <span className="bg-gradient-to-r from-[#06B6D4] via-[#8B5CF6] to-[#A855F7] bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(6,182,212,0.4)]">
                BugBuster
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              Scan, evaluate, and benchmark code complexity in real-time. Uncover hidden
              $O(n^2)$ quadratic bottlenecks, predict recursive call-stack overflows, and
              auto-synthesize optimized algorithmic replacements with instant diffs.
            </p>

            {/* Single Primary Call-To-Action Button enclosed in a prominent glowing neon box */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="p-1 rounded-2xl bg-gradient-to-r from-[#06B6D4]/30 via-purple-500/20 to-[#06B6D4]/30 border-2 border-[#06B6D4] shadow-[0_0_30px_rgba(6,182,212,0.5)]">
                <button
                  onClick={onNavigateToAnalyzer}
                  className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-xl font-black text-base text-slate-950 bg-gradient-to-r from-[#06B6D4] via-[#22D3EE] to-[#00F0FF] hover:from-[#00F0FF] hover:to-[#22D3EE] shadow-[0_0_20px_rgba(6,182,212,0.6)] transition-all cursor-pointer active:scale-98"
                >
                  <Zap className="w-5 h-5 text-slate-950 fill-slate-950" />
                  <span>Launch Analyzer Workspace →</span>
                </button>
              </div>

              <button
                onClick={onOpenDocs}
                className="inline-flex items-center gap-2 px-5 py-4 rounded-xl text-sm font-semibold text-slate-300 hover:text-white bg-slate-900/60 hover:bg-slate-800/80 border border-white/10 transition-colors cursor-pointer"
              >
                <span>Big-O Documentation</span>
              </button>
            </div>

            {/* Social proof trust metric */}
            <div className="pt-4 flex items-center gap-6 text-xs text-slate-400 font-mono">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Zero Installation</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span>Camera OCR Scan</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-400" />
                <span>Firebase Auth JWT</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Code Ingestion Preview Card (redundant CTA button removed) */}
          <div className="lg:col-span-5">
            <div className="relative group p-6 rounded-2xl bg-[#13131F]/90 border-2 border-cyan-400/60 backdrop-blur-2xl shadow-[0_0_35px_rgba(6,182,212,0.35)] transition-all duration-300 hover:border-purple-400/80 hover:shadow-[0_0_45px_rgba(168,85,247,0.4)]">
              
              {/* Glowing Corner Accents */}
              <div className="absolute -top-1.5 -left-1.5 w-6 h-6 border-t-2 border-l-2 border-cyan-400 rounded-tl" />
              <div className="absolute -top-1.5 -right-1.5 w-6 h-6 border-t-2 border-r-2 border-purple-400 rounded-tr" />
              <div className="absolute -bottom-1.5 -left-1.5 w-6 h-6 border-b-2 border-l-2 border-cyan-400 rounded-bl" />
              <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 border-b-2 border-r-2 border-purple-400 rounded-br" />

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-mono text-cyan-300 uppercase tracking-wider font-bold">
                    Live Engine Preview
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  ● Engine Ready
                </span>
              </div>

              {/* Code Snippet Preview Box */}
              <div className="rounded-xl bg-[#0A0A1A] p-3.5 border border-white/10 font-mono text-xs text-slate-300 mb-4 leading-relaxed overflow-hidden">
                <div className="flex items-center justify-between text-[10px] text-slate-500 border-b border-white/5 pb-2 mb-2">
                  <span>main.py</span>
                  <span className="text-rose-400 font-bold">O(n²) Quadratic</span>
                </div>
                <div className="text-purple-400">def bubble_sort(n):</div>
                <div className="text-slate-400 pl-4">arr = list(range(n, 0, -1))</div>
                <div className="text-cyan-300 pl-4">for i in range(n):</div>
                <div className="text-amber-300 pl-8">for j in range(0, n - i - 1):</div>
                <div className="text-emerald-300 pl-12">if arr[j] &gt; arr[j + 1]: swap()</div>
              </div>

              {/* Engine Metrics Telemetry Chips */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-white/5 flex flex-col">
                  <span className="text-[10px] text-slate-500">Heuristic Time</span>
                  <span className="text-rose-400 font-bold">O(N²) Quadratic</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-white/5 flex flex-col">
                  <span className="text-[10px] text-slate-500">Auxiliary Space</span>
                  <span className="text-cyan-300 font-bold">O(1) Constant</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span>AST Lexer & Profiler Online</span>
                </span>
                <span className="text-cyan-400/80">Interactive IDE</span>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* 🧩 FEATURE SHOWCASE SECTION */}
      <section id="features" className="px-4 sm:px-6 lg:px-8 py-12 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Engineered for Modern Software Architects
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Every layer designed to diagnose computational waste before shipping to production.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1 */}
          <div className="p-5 rounded-2xl bg-[#13131F]/70 border border-white/10 backdrop-blur-md hover:border-cyan-500/40 transition-all group">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 w-fit mb-4">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
              Big-O Asymptotic Proofs
            </h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Detect nested for/while loops, logarithmic division passes, and exponential branching. Formulate upper bounds with mathematical precision.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-5 rounded-2xl bg-[#13131F]/70 border border-white/10 backdrop-blur-md hover:border-purple-500/40 transition-all group">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/30 w-fit mb-4">
              <Camera className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-purple-300 transition-colors">
              Camera & Image OCR Scanner
            </h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Scan physical whiteboards, textbook problem sets, or code screenshots using front/back camera toggles with instant AST injection.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-5 rounded-2xl bg-[#13131F]/70 border border-white/10 backdrop-blur-md hover:border-cyan-500/40 transition-all group">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 w-fit mb-4">
              <HardDrive className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
              Firebase History Vault
            </h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Sign in with Firebase Auth to automatically attach JWT Bearer tokens to all API requests and sync historical benchmark executions.
            </p>
          </div>
        </div>
      </section>

      {/* 🏁 LANDING FOOTER */}
      <footer className="border-t border-white/5 bg-[#0A0A1A]/90 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">BugBuster</span>
            <span>·</span>
            <span>Production Code Complexity & Performance SaaS</span>
          </div>
          <div className="flex items-center gap-4 font-mono text-[11px] text-slate-400">
            <button onClick={onOpenDocs} className="hover:text-cyan-300 cursor-pointer">
              Docs
            </button>
            <span>·</span>
            <button onClick={onOpenPro} className="hover:text-cyan-300 cursor-pointer">
              Pricing
            </button>
            <span>·</span>
            <span>v3.0.0</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
