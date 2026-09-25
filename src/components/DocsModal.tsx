import React from 'react';
import { X, BookOpen, Clock, HardDrive, Check, Zap, ExternalLink } from 'lucide-react';

interface DocsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const COMPLEXITY_TABLE = [
  { notation: 'O(1)', name: 'Constant', ops10k: '1', rating: 'Optimal', color: 'text-emerald-400', example: 'Array index, Hash map get/set' },
  { notation: 'O(log N)', name: 'Logarithmic', ops10k: '14', rating: 'Optimal', color: 'text-emerald-400', example: 'Binary search, balanced BST query' },
  { notation: 'O(N)', name: 'Linear', ops10k: '10,000', rating: 'Good', color: 'text-amber-300', example: 'Linear scan, single loop, counting' },
  { notation: 'O(N log N)', name: 'Linearithmic', ops10k: '132,877', rating: 'Good', color: 'text-purple-400', example: 'Merge sort, Quick sort, Heap sort' },
  { notation: 'O(N²)', name: 'Quadratic', ops10k: '100,000,000', rating: 'Hazardous', color: 'text-rose-400', example: 'Nested loops, Bubble sort, pairwise check' },
  { notation: 'O(2ⁿ)', name: 'Exponential', ops10k: '1.9 × 10³⁰¹⁰', rating: 'Catastrophic', color: 'text-red-500', example: 'Unmemoized recursive Fibonacci, subsets' },
];

export const DocsModal: React.FC<DocsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div 
        className="relative w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl bg-[#0B1120] border border-cyan-500/30 p-6 shadow-2xl scrollbar-thin text-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Big-O Complexity & Performance Reference
            </h2>
            <p className="text-xs text-slate-400">
              Theoretical bounds, computational scales, and runtime classification
            </p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-slate-950/60 mb-6">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-white/[0.03] border-b border-white/10 text-slate-400">
              <tr>
                <th className="py-2.5 px-3">Notation</th>
                <th className="py-2.5 px-3">Growth Type</th>
                <th className="py-2.5 px-3">Ops at N=10⁴</th>
                <th className="py-2.5 px-3">Scaling Grade</th>
                <th className="py-2.5 px-3">Typical Canonical Implementation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {COMPLEXITY_TABLE.map((row) => (
                <tr key={row.notation} className="hover:bg-white/[0.02]">
                  <td className={`py-2.5 px-3 font-bold ${row.color}`}>{row.notation}</td>
                  <td className="py-2.5 px-3">{row.name}</td>
                  <td className="py-2.5 px-3 tabular-nums">{row.ops10k}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-white/5 border border-white/10">
                      {row.rating}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-400">{row.example}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Core Principles */}
        <div className="space-y-4 text-xs leading-relaxed text-slate-300">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-white/10">
            <h4 className="font-bold text-sm text-cyan-300 mb-1 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Time Complexity Analysis
            </h4>
            <p>
              Big-O notation establishes an upper asymptotic bound on how algorithm runtime grows
              relative to input length <code className="text-cyan-200">N</code>. Constant multipliers and
              lower-order terms are eliminated to isolate fundamental structural limits under infinite scale.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-white/10">
            <h4 className="font-bold text-sm text-purple-300 mb-1 flex items-center gap-2">
              <HardDrive className="w-4 h-4" />
              Auxiliary Space vs. Total Space
            </h4>
            <p>
              Space complexity measures auxiliary memory required beyond the input itself. 
              Recursive algorithms consume stack memory proportional to recursion call depth, whereas
              iterative algorithms often operate in <code className="text-purple-200">O(1)</code> in-place registers.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 text-xs font-semibold transition-colors cursor-pointer border border-cyan-500/40"
          >
            Got it, return to analyzer
          </button>
        </div>
      </div>
    </div>
  );
};
