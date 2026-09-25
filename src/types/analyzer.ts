export type SupportedLanguage = 'python' | 'javascript' | 'cpp' | 'java' | 'typescript';

export type ComplexityClass = 
  | 'O(1)' 
  | 'O(log N)' 
  | 'O(N)' 
  | 'O(N log N)' 
  | 'O(N²)' 
  | 'O(N³)' 
  | 'O(2ⁿ)' 
  | 'O(N!)';

export interface PerformanceDataPoint {
  n: number;
  inputCodeMs: number;     // 🔴 Input Code Performance (Neon Red/Magenta #FF2E93)
  actualTimeMs?: number;   // Alias for inputCodeMs
  optimizedMs: number;     // 🔵 Theoretical Best/Expected baseline (Neon Cyan #06B6D4)
  worstCaseMs: number;     // 🟣 Theoretical Worst baseline (Electric Purple #A855F7)
  actualOps: number;
  optimizedOps: number;
  worstCaseOps: number;
  o1: number;
  oLogN: number;
  oN: number;
  oNLogN: number;
  oN2: number;
}

export interface OptimizationSuggestion {
  title: string;
  bottleneck: string;
  recommendation: string;
  expectedImprovement: string;
  speedupBadge: string;    // e.g. "🚀 3.2x Faster Execution" or "🚀 450x Speed Acceleration"
  originalSnippet: string;
  optimizedSnippet: string;
  explanation: string;
}

export interface AnalysisResult {
  id: string;
  timestamp: string;
  language: SupportedLanguage;
  code: string;
  filename?: string;
  timeComplexity: {
    worstCase: ComplexityClass;
    bestCase: ComplexityClass;
    averageCase: ComplexityClass;
    formula: string;
    level: 'optimal' | 'moderate' | 'critical';
    summary: string;
  };
  spaceComplexity: {
    complexity: ComplexityClass;
    memoryType: string;
    auxiliarySpace: string;
    impactScore: 'Minimal' | 'Moderate' | 'Heavy';
    stackDepth: string;
    summary: string;
  };
  efficiency: {
    score: number; // 0 - 100
    grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
    tier: string;
    statusText: string;
    scalabilityRating: string;
  };
  chartData: PerformanceDataPoint[];
  loopDepth: number;
  recursionDetected: boolean;
  allocationsDetected: string[];
  suggestions: OptimizationSuggestion[];
  benchmarkTicker?: string;
}

export interface CodePreset {
  id: string;
  name: string;
  complexityLabel: string;
  category: 'Brute Force' | 'Divide & Conquer' | 'Recursion' | 'Optimal' | 'Search';
  language: SupportedLanguage;
  filename: string;
  code: string;
  expectedTime: ComplexityClass;
  expectedSpace: ComplexityClass;
  efficiencyScore: number;
  summary: string;
  optimization: OptimizationSuggestion;
}

export interface HistoryItem {
  id: string;
  title: string;
  filename: string;
  language: SupportedLanguage;
  code: string;
  timestamp: string;
  timeComplexity: ComplexityClass;
  spaceComplexity: ComplexityClass;
  efficiencyScore: number;
}
