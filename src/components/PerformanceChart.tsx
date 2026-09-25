import React, { useState, useMemo } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { PerformanceDataPoint } from '../types/analyzer';
import { TrendingUp, Layers, Activity, RefreshCw, Maximize2, Minimize2 } from 'lucide-react';

interface PerformanceChartProps {
  data: PerformanceDataPoint[];
  worstCaseComplexity: string;
  isAnalyzing: boolean;
  isEnlarged?: boolean;
  onToggleEnlarge?: () => void;
}

// Fallback points in case data array is initializing
const FALLBACK_POINTS: PerformanceDataPoint[] = [
  { n: 10, inputCodeMs: 0.001, actualTimeMs: 0.001, optimizedMs: 0.001, worstCaseMs: 0.002, actualOps: 50, optimizedOps: 10, worstCaseOps: 100, o1: 1, oLogN: 3, oN: 10, oNLogN: 33, oN2: 100 },
  { n: 50, inputCodeMs: 0.025, actualTimeMs: 0.025, optimizedMs: 0.002, worstCaseMs: 0.055, actualOps: 1250, optimizedOps: 50, worstCaseOps: 2500, o1: 1, oLogN: 6, oN: 50, oNLogN: 282, oN2: 2500 },
  { n: 100, inputCodeMs: 0.111, actualTimeMs: 0.111, optimizedMs: 0.003, worstCaseMs: 0.222, actualOps: 5000, optimizedOps: 100, worstCaseOps: 10000, o1: 1, oLogN: 7, oN: 100, oNLogN: 664, oN2: 10000 },
  { n: 500, inputCodeMs: 2.778, actualTimeMs: 2.778, optimizedMs: 0.016, worstCaseMs: 5.556, actualOps: 125000, optimizedOps: 500, worstCaseOps: 250000, o1: 1, oLogN: 9, oN: 500, oNLogN: 4483, oN2: 250000 },
  { n: 1000, inputCodeMs: 11.111, actualTimeMs: 11.111, optimizedMs: 0.033, worstCaseMs: 22.222, actualOps: 500000, optimizedOps: 1000, worstCaseOps: 1000000, o1: 1, oLogN: 10, oN: 1000, oNLogN: 9966, oN2: 1000000 },
  { n: 2500, inputCodeMs: 69.444, actualTimeMs: 69.444, optimizedMs: 0.083, worstCaseMs: 138.889, actualOps: 3125000, optimizedOps: 2500, worstCaseOps: 6250000, o1: 1, oLogN: 11, oN: 2500, oNLogN: 28219, oN2: 6250000 },
  { n: 5000, inputCodeMs: 277.778, actualTimeMs: 277.778, optimizedMs: 0.167, worstCaseMs: 555.556, actualOps: 12500000, optimizedOps: 5000, worstCaseOps: 25000000, o1: 1, oLogN: 12, oN: 5000, oNLogN: 61439, oN2: 25000000 },
];

export const PerformanceChart: React.FC<PerformanceChartProps> = ({
  data,
  worstCaseComplexity,
  isAnalyzing,
  isEnlarged,
  onToggleEnlarge,
}) => {
  const [metricType, setMetricType] = useState<'time' | 'ops'>('time');
  const [scaleType, setScaleType] = useState<'linear' | 'log'>('linear');
  
  // 3 distinct traces visibility states
  const [visibleTraces, setVisibleTraces] = useState<{
    inputCode: boolean;
    bestBaseline: boolean;
    worstBaseline: boolean;
  }>({
    inputCode: true,
    bestBaseline: true,
    worstBaseline: true,
  });

  const toggleTrace = (key: keyof typeof visibleTraces) => {
    setVisibleTraces((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Safe numerical normalization
  const chartData = useMemo(() => {
    const rawData = data && data.length > 0 ? data : FALLBACK_POINTS;

    return rawData.map((d) => {
      // 🔴 1. Input Code Performance
      let rawInput = metricType === 'time' 
        ? (d.inputCodeMs ?? d.actualTimeMs ?? (d.actualOps ? d.actualOps / 45000 : 0.001))
        : (d.actualOps ?? (d.inputCodeMs ? d.inputCodeMs * 45000 : 10));

      // 🔵 2. Theoretical Best / Expected baseline (O(N) / target)
      let rawBest = metricType === 'time'
        ? (d.optimizedMs ?? (d.optimizedOps ? d.optimizedOps / 45000 : 0.001))
        : (d.optimizedOps ?? d.oN ?? 1);

      // 🟣 3. Theoretical Worst baseline (O(N²) / O(2ⁿ))
      let rawWorst = metricType === 'time'
        ? (d.worstCaseMs ?? (d.worstCaseOps ? d.worstCaseOps / 45000 : 0.01))
        : (d.worstCaseOps ?? d.oN2 ?? 100);

      // Ensure positive numbers for log scale safety
      if (scaleType === 'log') {
        rawInput = Math.max(0.001, Number(rawInput) || 0.001);
        rawBest = Math.max(0.001, Number(rawBest) || 0.001);
        rawWorst = Math.max(0.001, Number(rawWorst) || 0.001);
      } else {
        rawInput = Math.max(0, Number(rawInput) || 0);
        rawBest = Math.max(0, Number(rawBest) || 0);
        rawWorst = Math.max(0, Number(rawWorst) || 0);
      }

      return {
        n: d.n,
        inputCode: Number(rawInput.toFixed(3)),
        bestBaseline: Number(rawBest.toFixed(3)),
        worstBaseline: Number(rawWorst.toFixed(3)),
      };
    });
  }, [data, metricType, scaleType]);

  const formatYAxis = (val: number) => {
    if (val === 0) return '0';
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `${(val / 1_000).toFixed(0)}k`;
    if (val < 1 && val > 0) return val.toFixed(2);
    return String(val);
  };

  return (
    <div className="rounded-2xl bg-[#13131F]/90 border border-white/10 backdrop-blur-md p-4 flex flex-col justify-between shadow-xl transition-all hover:border-white/20">
      
      {/* 🟢 Chart Header: Title, Complexity Badge & Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.25)]">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white flex items-center gap-2 font-mono">
              <span>Execution Scaling Analysis</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider">
                {worstCaseComplexity}
              </span>
            </h4>
            <p className="text-[10px] text-slate-400 font-mono">
              Multi-Line Comparison: Input Code vs. Best & Worst Bounds
            </p>
          </div>
        </div>

        {/* Action Controls: Metric & Scale Toggles */}
        <div className="flex items-center gap-1.5">
          {/* Metric Toggle: Time vs Ops */}
          <div className="flex items-center p-0.5 rounded-lg bg-slate-950/80 border border-white/10 text-[10px] font-mono">
            <button
              onClick={() => setMetricType('time')}
              className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
                metricType === 'time'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_8px_rgba(6,182,212,0.3)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Time (ms)
            </button>
            <button
              onClick={() => setMetricType('ops')}
              className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
                metricType === 'ops'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-[0_0_8px_rgba(168,85,247,0.3)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Ops (Count)
            </button>
          </div>

          {/* Scale Toggle: Linear vs Logarithmic */}
          <div className="flex items-center p-0.5 rounded-lg bg-slate-950/80 border border-white/10 text-[10px] font-mono">
            <button
              onClick={() => setScaleType('linear')}
              className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
                scaleType === 'linear'
                  ? 'bg-white/10 text-white font-bold'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
              title="Linear Scale"
            >
              Linear
            </button>
            <button
              onClick={() => setScaleType('log')}
              className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
                scaleType === 'log'
                  ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
              title="Logarithmic Scale"
            >
              Log
            </button>
          </div>

          {/* Enlarge / Fullscreen (Maximize / Minimize) Button */}
          {onToggleEnlarge && (
            <button
              onClick={onToggleEnlarge}
              className="p-1.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-slate-400 hover:text-cyan-300 border border-white/10 transition-colors cursor-pointer"
              title={isEnlarged ? "Restore View" : "Maximize / Fullscreen Chart"}
            >
              {isEnlarged ? <Minimize2 className="w-3.5 h-3.5 text-cyan-400" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* 🔵 Chart Canvas: ResponsiveContainer with 3 Glowing Traces */}
      <div className={`relative w-full ${isEnlarged ? 'h-[500px] min-h-[420px]' : 'h-[220px]'} select-none bg-slate-950/40 rounded-xl p-1 border border-white/5 transition-all`}>
        {isAnalyzing && (
          <div className="absolute inset-0 z-20 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center gap-2 rounded-xl">
            <div className="w-7 h-7 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
            <span className="font-mono text-xs text-cyan-300">
              Profiling execution curve traces...
            </span>
          </div>
        )}

        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 12, right: 14, left: -15, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.06)" />
            <XAxis
              dataKey="n"
              stroke="#64748B"
              fontSize={10}
              fontFamily="JetBrains Mono, monospace"
              tickFormatter={(val) => `N=${val}`}
              tickLine={false}
            />
            <YAxis
              scale={scaleType === 'log' ? 'log' : 'auto'}
              domain={scaleType === 'log' ? ['auto', 'auto'] : [0, 'auto']}
              stroke="#64748B"
              fontSize={10}
              fontFamily="JetBrains Mono, monospace"
              tickFormatter={formatYAxis}
              tickLine={false}
            />
            
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-xl bg-[#0A0A16]/95 border border-cyan-500/40 p-3 shadow-2xl backdrop-blur-xl font-mono text-[11px] min-w-[210px]">
                      <div className="text-cyan-300 font-bold mb-2 pb-1.5 border-b border-white/10 flex justify-between items-center">
                        <span className="text-slate-400">Input Size:</span>
                        <span className="text-white text-xs">N = {Number(label).toLocaleString()}</span>
                      </div>
                      <div className="space-y-1.5">
                        {payload.map((entry, idx) => (
                          <div key={idx} className="flex items-center justify-between gap-3">
                            <span className="flex items-center gap-2 font-medium" style={{ color: entry.color }}>
                              <span 
                                className="w-2 h-2 rounded-full" 
                                style={{ backgroundColor: entry.color, boxShadow: `0 0 6px ${entry.color}` }} 
                              />
                              <span>{entry.name}:</span>
                            </span>
                            <span className="font-bold text-white tabular-nums">
                              {Number(entry.value).toLocaleString()} {metricType === 'time' ? 'ms' : 'ops'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />

            {/* 🟣 Trace 3: Theoretical Worst Bound (Electric Purple #A855F7) */}
            {visibleTraces.worstBaseline && (
              <Line
                type="monotone"
                dataKey="worstBaseline"
                name="Worst Bound"
                stroke="#A855F7"
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={{ r: 2.5, fill: '#A855F7', stroke: '#13131F', strokeWidth: 1 }}
                activeDot={{ r: 4.5, fill: '#A855F7', stroke: '#FFFFFF', strokeWidth: 1.5 }}
              />
            )}

            {/* 🔵 Trace 2: Theoretical Best / Expected Target (Neon Cyan #06B6D4) */}
            {visibleTraces.bestBaseline && (
              <Line
                type="monotone"
                dataKey="bestBaseline"
                name="Expected Target"
                stroke="#06B6D4"
                strokeWidth={2}
                strokeDasharray="3 3"
                dot={{ r: 2.5, fill: '#06B6D4', stroke: '#13131F', strokeWidth: 1 }}
                activeDot={{ r: 4.5, fill: '#06B6D4', stroke: '#FFFFFF', strokeWidth: 1.5 }}
              />
            )}

            {/* 🔴 Trace 1: Input Code Performance (Neon Red/Magenta #F43F5E) */}
            {visibleTraces.inputCode && (
              <Line
                type="monotone"
                dataKey="inputCode"
                name="Input Code"
                stroke="#F43F5E"
                strokeWidth={3}
                dot={{ r: 3.5, fill: '#F43F5E', stroke: '#0A0A1A', strokeWidth: 1.5 }}
                activeDot={{ r: 6, fill: '#F43F5E', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            )}

          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* 🟣 Interactive Legend: Multi-Line Filters with Color Dots */}
      <div className="mt-3 pt-2.5 border-t border-white/5 flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-mono select-none">
        <span className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold">
          Interactive Traces:
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {/* 🔴 Input Code Toggle */}
          <button
            onClick={() => toggleTrace('inputCode')}
            className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg cursor-pointer transition-all border ${
              visibleTraces.inputCode
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-[0_0_8px_rgba(244,63,94,0.3)]'
                : 'text-slate-500 border-transparent hover:text-slate-300'
            }`}
            title="Toggle Current Code profiling curve"
          >
            <span className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.8)]" />
            <span className="font-bold">Input Code</span>
          </button>

          {/* 🔵 Best Target Toggle */}
          <button
            onClick={() => toggleTrace('bestBaseline')}
            className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg cursor-pointer transition-all border ${
              visibleTraces.bestBaseline
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-[0_0_8px_rgba(6,182,212,0.3)]'
                : 'text-slate-500 border-transparent hover:text-slate-300'
            }`}
            title="Toggle Best / Expected baseline curve"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(6,182,212,0.8)]" />
            <span>Target O(N)</span>
          </button>

          {/* 🟣 Worst Bound Toggle */}
          <button
            onClick={() => toggleTrace('worstBaseline')}
            className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg cursor-pointer transition-all border ${
              visibleTraces.worstBaseline
                ? 'bg-purple-500/20 text-purple-300 border-purple-500/40 shadow-[0_0_8px_rgba(168,85,247,0.3)]'
                : 'text-slate-500 border-transparent hover:text-slate-300'
            }`}
            title="Toggle Worst Case upper bound curve"
          >
            <span className="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_6px_rgba(168,85,247,0.8)]" />
            <span>Worst Bound</span>
          </button>
        </div>
      </div>

    </div>
  );
};
