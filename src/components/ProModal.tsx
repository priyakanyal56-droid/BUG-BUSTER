import React, { useState } from 'react';
import { X, Sparkles, Check, Zap, Shield, ArrowRight } from 'lucide-react';

interface ProModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProModal: React.FC<ProModalProps> = ({ isOpen, onClose }) => {
  const [subscribed, setSubscribed] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div 
        className="relative w-full max-w-2xl rounded-2xl bg-[#0B1120] border border-cyan-500/40 p-6 sm:p-8 shadow-2xl text-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center max-w-lg mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>BugBuster Professional Engine</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Unlock Unlimited Asymptotic Intelligence
          </h3>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Accelerate algorithmic audits with multi-file repository scanning, dynamic memory flamegraphs, and continuous CI/CD complexity regression guards.
          </p>
        </div>

        {/* Plan Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {/* Free Tier */}
          <div className="p-5 rounded-xl bg-slate-950/60 border border-white/10 flex flex-col justify-between">
            <div>
              <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">Free Community</div>
              <div className="text-2xl font-bold text-white mt-1 mb-3">₹0 <span className="text-xs font-normal text-slate-400">/ forever</span></div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Real-time heuristic AST profiling</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Interactive scaling curves up to N=10⁴</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Standard 5 language presets</span>
                </li>
              </ul>
            </div>
            <button
              onClick={onClose}
              className="mt-6 w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition-colors cursor-pointer border border-white/10"
            >
              Current Active Plan
            </button>
          </div>

          {/* Pro Tier */}
          <div className="relative p-5 rounded-xl bg-gradient-to-b from-cyan-950/30 to-purple-950/30 border border-cyan-500/50 shadow-[0_0_25px_rgba(0,240,255,0.2)] flex flex-col justify-between">
            <div className="absolute -top-2.5 right-4 px-2 py-0.5 rounded-full bg-gradient-to-r from-cyan-500 to-purple-600 text-[10px] font-mono font-bold text-white uppercase tracking-wider">
              Recommended
            </div>
            <div>
              <div className="text-xs font-mono text-cyan-300 uppercase tracking-wider">Pro Engineer</div>
              <div className="text-2xl font-bold text-white mt-1 mb-3">₹500 <span className="text-xs font-normal text-slate-400">/ month</span></div>
              <ul className="space-y-2 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Deep AI semantic complexity verification</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Unlimited N & empirical microsecond benchmarks</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>GitHub PR bot for Big-O regression checks</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Custom CPU cache alignment profiler</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => {
                setSubscribed(true);
                setTimeout(() => {
                  setSubscribed(false);
                  onClose();
                }, 1800);
              }}
              className="mt-6 w-full py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white text-xs font-bold transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)] cursor-pointer flex items-center justify-center gap-2"
            >
              {subscribed ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>Pro Tier Activated!</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-cyan-200" />
                  <span>Upgrade to Pro — ₹500</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        <div className="text-center text-[11px] font-mono text-slate-400">
          Cancel anytime · 14-day money-back guarantee · Enterprise SLA available
        </div>
      </div>
    </div>
  );
};
