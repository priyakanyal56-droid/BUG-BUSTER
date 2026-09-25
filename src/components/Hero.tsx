import React from 'react';
import { Gauge, Clock, HardDrive, Cpu, Terminal } from 'lucide-react';

export const Hero: React.FC = () => {
  return (
    <section className="relative z-10 pt-8 pb-6 px-4 sm:px-6 lg:px-8 text-center max-w-5xl mx-auto">
      {/* Sub-headline tracker tag */}
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 text-xs font-mono mb-4 backdrop-blur-md shadow-[0_0_15px_rgba(0,240,255,0.15)]">
        <Terminal className="w-3.5 h-3.5 text-cyan-400" />
        <span>Algorithmic Profiling & Asymptotic Performance Engine</span>
      </div>

      {/* Main Gradient Headline */}
      <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-4 [text-wrap:balance]">
        Analyze Code Complexity in{' '}
        <span className="bg-gradient-to-r from-[#00F0FF] via-[#7000FF] to-[#A855F7] bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(0,240,255,0.4)]">
          Real-Time
        </span>
      </h1>

      {/* Subtitle detailing Big-O time, space complexity, execution profiling */}
      <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-300 leading-relaxed [text-wrap:balance] mb-6">
        Evaluate mathematical asymptotic bounds, identify nested loop bottlenecks, predict stack memory
        exhaustion, and inspect dynamic theoretical vs actual CPU curves with instant AI optimization diffs.
      </p>

      {/* 3 Quick Capability Pillars */}
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs text-slate-400 font-mono">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-cyan-400" />
          <span>Big-O Time Complexity (Worst / Best)</span>
        </div>
        <div className="hidden sm:inline-block text-slate-700">/</div>
        <div className="flex items-center gap-2">
          <HardDrive className="w-4 h-4 text-purple-400" />
          <span>Auxiliary RAM & Call Stack Depth</span>
        </div>
        <div className="hidden sm:inline-block text-slate-700">/</div>
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-emerald-400" />
          <span>Empirical vs Theoretical Scaling (N=10⁴)</span>
        </div>
      </div>
    </section>
  );
};
