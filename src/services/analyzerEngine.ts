import { AnalysisResult, ComplexityClass, PerformanceDataPoint, SupportedLanguage, OptimizationSuggestion } from '../types/analyzer';
import { PRESETS } from '../data/presets';

// Generate multi-line curve data points for charting
export function generatePerformanceCurves(
  complexity: ComplexityClass,
  multiplier = 1.0
): PerformanceDataPoint[] {
  const nValues = [10, 50, 100, 250, 500, 1000, 2500, 5000, 10000];

  return nValues.map((n) => {
    const o1 = 1;
    const oLogN = Math.max(1, Math.round(Math.log2(n) * 1.5));
    const oN = n;
    const oNLogN = Math.round(n * Math.log2(n));
    const oN2 = Math.min(100_000_000, n * n);

    let actualOps = 0;
    let optimizedOps = 0;
    let worstCaseOps = 0;

    switch (complexity) {
      case 'O(1)':
        actualOps = Math.round(1 * multiplier);
        optimizedOps = 1;
        worstCaseOps = Math.round(n * (n / 2));
        break;
      case 'O(log N)':
        actualOps = Math.round(Math.log2(n) * 1.8 * multiplier);
        optimizedOps = Math.round(Math.log2(n));
        worstCaseOps = n * n;
        break;
      case 'O(N)':
        actualOps = Math.round(n * 1.2 * multiplier);
        optimizedOps = Math.round(n * 0.4);
        worstCaseOps = Math.round(n * n * 0.5);
        break;
      case 'O(N log N)':
        actualOps = Math.round(n * Math.log2(n) * 1.4 * multiplier);
        optimizedOps = n;
        worstCaseOps = n * n;
        break;
      case 'O(N²)':
        actualOps = Math.round(n * (n / 2) * multiplier);
        // Target baseline is linear O(n) or O(n log n)
        optimizedOps = Math.round(n * 1.5);
        worstCaseOps = Math.round(n * n);
        break;
      case 'O(N³)':
        actualOps = Math.min(100_000_000, Math.round(Math.pow(n, 3) * 0.4 * multiplier));
        optimizedOps = Math.round(n * Math.log2(n) * 2);
        worstCaseOps = Math.min(100_000_000, Math.round(Math.pow(n, 3)));
        break;
      case 'O(2ⁿ)':
        actualOps = n <= 25 ? Math.round(Math.pow(2, n) * multiplier) : 100_000_000;
        optimizedOps = n; // Iterative O(N)
        worstCaseOps = 100_000_000;
        break;
      default:
        actualOps = n * multiplier;
        optimizedOps = Math.round(n * 0.6);
        worstCaseOps = n * n;
    }

    // Time estimate in milliseconds based on ~50M instructions/sec with system overhead
    const inputCodeMs = Math.max(0.001, Number((actualOps / 45_000).toFixed(3)));
    const optimizedMs = Math.max(0.001, Number((Math.max(1, optimizedOps) / 45_000).toFixed(3)));
    const worstCaseMs = Math.max(0.001, Number((Math.max(10, worstCaseOps) / 45_000).toFixed(3)));

    return {
      n,
      inputCodeMs,
      actualTimeMs: inputCodeMs,
      optimizedMs,
      worstCaseMs,
      actualOps,
      optimizedOps,
      worstCaseOps,
      o1,
      oLogN,
      oN,
      oNLogN,
      oN2,
    };
  });
}

// Heuristic parser to detect complexity patterns in custom user code
export function inspectCodeHeuristically(
  code: string,
  language: SupportedLanguage
): {
  timeClass: ComplexityClass;
  spaceClass: ComplexityClass;
  loopDepth: number;
  recursionDetected: boolean;
  allocations: string[];
  efficiencyScore: number;
  suggestion: OptimizationSuggestion;
} {
  // Check if code matches any preset closely first
  const matchedPreset = PRESETS.find(p => 
    code.trim().includes(p.name) || 
    (code.length > 30 && p.code.includes(code.substring(0, 35)))
  );

  if (matchedPreset) {
    return {
      timeClass: matchedPreset.expectedTime,
      spaceClass: matchedPreset.expectedSpace,
      loopDepth: matchedPreset.expectedTime === 'O(N³)' ? 3 : matchedPreset.expectedTime === 'O(N²)' ? 2 : 1,
      recursionDetected: matchedPreset.expectedTime === 'O(2ⁿ)' || matchedPreset.expectedTime === 'O(N log N)',
      allocations: matchedPreset.expectedSpace === 'O(N²)' ? ['2D Matrix buffer', 'Heap memory'] : ['Local registers'],
      efficiencyScore: matchedPreset.efficiencyScore,
      suggestion: matchedPreset.optimization,
    };
  }

  const cleanCode = code.toLowerCase();
  
  // Count loop depth
  const forMatches = (cleanCode.match(/\bfor\s*\(|\bfor\s+[a-z0-9_]+\s+in/g) || []).length;
  const whileMatches = (cleanCode.match(/\bwhile\s*\(/g) || []).length;
  const loopCount = forMatches + whileMatches;

  // Check for nested loop indicators
  const hasNestedLoops = 
    /for[\s\S]*?for/i.test(code) || 
    /while[\s\S]*?while/i.test(code) || 
    /for[\s\S]*?while/i.test(code) ||
    /while[\s\S]*?for/i.test(code);

  const hasTripleNested = 
    /for[\s\S]*?for[\s\S]*?for/i.test(code) || 
    /while[\s\S]*?for[\s\S]*?for/i.test(code);

  // Check for logarithmic division inside loops
  const hasLogDivision = 
    /\/=|\/\s*2|\/\/\s*2|>>=|\>\>\s*1|mid\s*=|binary_search|low\s*<\s*high/i.test(code);

  // Check for recursion
  const functionDefs = code.match(/function\s+([a-zA-Z0-9_$]+)|def\s+([a-zA-Z0-9_$]+)|([a-zA-Z0-9_$]+)\s*\([^)]*\)\s*\{/g);
  let recursionDetected = false;
  let funcName = '';

  if (functionDefs && functionDefs.length > 0) {
    const rawName = functionDefs[0].replace(/^(function|def)\s+/, '').replace(/\s*\(.*/, '').trim();
    if (rawName && rawName.length > 1) {
      funcName = rawName;
      const callMatches = (code.match(new RegExp(`\\b${funcName}\\s*\\(`, 'g')) || []).length;
      if (callMatches >= 2) {
        recursionDetected = true;
      }
    }
  }

  // Check dual branching recursion (Fibonacci style)
  const isBranchingRecursion = 
    recursionDetected && 
    (code.includes(`${funcName}(`) && code.includes(`+`) && (code.match(new RegExp(`\\b${funcName}\\s*\\(`, 'g')) || []).length >= 3);

  // Allocations detection
  const allocations: string[] = [];
  if (/\[\s*\]|\bnew\s+Array|\bnew\s+vector|\bvector<|\blist\(|\bArrayList/i.test(code)) {
    allocations.push('Dynamic Array Allocation');
  }
  if (/new\s+Map|\bnew\s+Set|\bdict\(|\bHashMap|\bunordered_map/i.test(code)) {
    allocations.push('Hash Map / Set Table');
  }
  if (/new\s+\w+\[\s*\]\[\s*\]|\[\s*\[\s*\]/i.test(code)) {
    allocations.push('2D Matrix Grid Buffer');
  }
  if (recursionDetected) {
    allocations.push('Call Stack Frames (Recursive Depth)');
  }
  if (allocations.length === 0) {
    allocations.push('Primitive Stack Registers (In-Place)');
  }

  // Determine complexity class
  let timeClass: ComplexityClass = 'O(N)';
  let spaceClass: ComplexityClass = 'O(1)';
  let loopDepth = 1;
  let efficiencyScore = 75;

  if (isBranchingRecursion) {
    timeClass = 'O(2ⁿ)';
    spaceClass = 'O(N)';
    loopDepth = 0;
    efficiencyScore = 18;
  } else if (hasTripleNested) {
    timeClass = 'O(N³)';
    spaceClass = allocations.some(a => a.includes('Matrix')) ? 'O(N²)' : 'O(1)';
    loopDepth = 3;
    efficiencyScore = 32;
  } else if (hasNestedLoops) {
    timeClass = 'O(N²)';
    spaceClass = 'O(1)';
    loopDepth = 2;
    efficiencyScore = 48;
  } else if (hasLogDivision && loopCount > 0) {
    timeClass = 'O(log N)';
    spaceClass = 'O(1)';
    loopDepth = 1;
    efficiencyScore = 95;
  } else if (recursionDetected && hasLogDivision) {
    timeClass = 'O(N log N)';
    spaceClass = 'O(log N)';
    loopDepth = 1;
    efficiencyScore = 86;
  } else if (loopCount === 0 && !recursionDetected) {
    timeClass = 'O(1)';
    spaceClass = 'O(1)';
    loopDepth = 0;
    efficiencyScore = 98;
  } else {
    timeClass = 'O(N)';
    spaceClass = allocations.length > 1 ? 'O(N)' : 'O(1)';
    loopDepth = 1;
    efficiencyScore = 78;
  }

  // Suggestion tailored to findings
  let suggestion: OptimizationSuggestion;
  if (timeClass === 'O(N²)' || timeClass === 'O(N³)') {
    suggestion = {
      title: 'Eliminate Nested Quadratic Loops via Hash-Based Indexing',
      bottleneck: 'Inner loop re-iterates through dataset for every outer element pass (N × (N-1)/2 iterations).',
      recommendation: 'Tip: Replace inner nested loop with a Hash Map to reduce time complexity from O(n²) to O(n).',
      expectedImprovement: 'Time Complexity: Reduced from Quadratic O(n²) to Linear O(n).',
      speedupBadge: '🚀 3.2x Faster Execution',
      originalSnippet: `for (let i = 0; i < n; i++) {\n  for (let j = i + 1; j < n; j++) {\n    if (match(arr[i], arr[j])) return true;\n  }\n}`,
      optimizedSnippet: `const lookup = new Set();\nfor (const item of arr) {\n  if (lookup.has(target - item)) return true;\n  lookup.add(item);\n}`,
      explanation: 'Hashing provides amortized O(1) membership lookups, completely eliminating redundant re-traversals of the collection.'
    };
  } else if (timeClass === 'O(2ⁿ)') {
    suggestion = {
      title: 'Convert Exponential Recursion to Linear Iteration / Memoization',
      bottleneck: 'Branching recursive calls spawn 2^N leaf nodes computing overlapping subproblems.',
      recommendation: 'Tip: Add memoization or rewrite as an iterative dynamic programming loop.',
      expectedImprovement: 'Time Complexity: O(2ⁿ) ➔ O(n) | Prevents Call Stack Overflow.',
      speedupBadge: '🚀 1,000x Exponential Speedup',
      originalSnippet: `return solve(n - 1) + solve(n - 2);`,
      optimizedSnippet: `const dp = new Array(n + 1);\ndp[0] = 0; dp[1] = 1;\nfor (let i = 2; i <= n; i++) {\n  dp[i] = dp[i - 1] + dp[i - 2];\n}`,
      explanation: 'Memoization caches subproblem outputs so each discrete state is computed exactly once.'
    };
  } else {
    suggestion = {
      title: 'Memory Alignment & Vectorized Batch Processing',
      bottleneck: 'Linear traversal is optimal in Big-O, but can be sped up via SIMD and cache locality.',
      recommendation: 'Ensure continuous array memory buffers to maximize CPU cache line pre-fetching.',
      expectedImprovement: 'Throughput: ~2.5x cache hit acceleration for large N datasets.',
      speedupBadge: '🚀 2.5x Throughput Acceleration',
      originalSnippet: `for (let i = 0; i < arr.length; i++) { ... }`,
      optimizedSnippet: `// Use contiguous TypedArrays (e.g. Float64Array / Int32Array) for heavy numeric workloads\nconst buffer = new Int32Array(arr);`,
      explanation: 'Modern CPU prefetchers can vectorize contiguous memory without cache eviction penalties.'
    };
  }

  return {
    timeClass,
    spaceClass,
    loopDepth,
    recursionDetected,
    allocations,
    efficiencyScore,
    suggestion,
  };
}

// Clean async request handler matching backend API pattern
export async function analyzeCode(
  code: string,
  language: SupportedLanguage
): Promise<AnalysisResult> {
  // Simulate network/profiler latency of 1.2s
  await new Promise((resolve) => setTimeout(resolve, 1100));

  const inspection = inspectCodeHeuristically(code, language);
  const chartData = generatePerformanceCurves(inspection.timeClass);

  let grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F' = 'B';
  let tier = 'Standard Algorithmic Scaling';
  let timeLevel: 'optimal' | 'moderate' | 'critical' = 'moderate';

  if (inspection.efficiencyScore >= 95) {
    grade = 'A+';
    tier = 'Optimal Sub-Linear Execution';
    timeLevel = 'optimal';
  } else if (inspection.efficiencyScore >= 85) {
    grade = 'A';
    tier = 'Near-Optimal Log-Linear Bound';
    timeLevel = 'optimal';
  } else if (inspection.efficiencyScore >= 70) {
    grade = 'B';
    tier = 'Linear Scalable Bound';
    timeLevel = 'optimal';
  } else if (inspection.efficiencyScore >= 45) {
    grade = 'C';
    tier = 'Quadratic Bottleneck';
    timeLevel = 'moderate';
  } else if (inspection.efficiencyScore >= 30) {
    grade = 'D';
    tier = 'Polynomial Constraint';
    timeLevel = 'critical';
  } else {
    grade = 'F';
    tier = 'Exponential Critical Hazard';
    timeLevel = 'critical';
  }

  const memoryImpact = 
    inspection.spaceClass === 'O(1)' ? 'Minimal' :
    inspection.spaceClass === 'O(log N)' ? 'Minimal' :
    inspection.spaceClass === 'O(N)' ? 'Moderate' : 'Heavy';

  return {
    id: `eval_${Date.now()}`,
    timestamp: new Date().toLocaleTimeString(),
    language,
    code,
    timeComplexity: {
      worstCase: inspection.timeClass,
      bestCase: inspection.timeClass === 'O(N²)' ? 'O(N)' : (inspection.timeClass === 'O(2ⁿ)' ? 'O(1)' : inspection.timeClass),
      averageCase: inspection.timeClass,
      formula: `T(N) = ${inspection.timeClass === 'O(N²)' ? 'a·N² + b·N + c' : inspection.timeClass === 'O(log N)' ? 'k·log₂(N)' : 'c·N'}`,
      level: timeLevel,
      summary: `Growth rate scales with ${inspection.timeClass} complexity as input array size expands.`,
    },
    spaceComplexity: {
      complexity: inspection.spaceClass,
      memoryType: inspection.recursionDetected ? 'Recursive Stack Frames' : 'Heap & Register Allocation',
      auxiliarySpace: inspection.spaceClass === 'O(1)' ? 'Fixed scalar registers (0 extra heap)' : `${inspection.spaceClass} proportional buffer`,
      impactScore: memoryImpact,
      stackDepth: inspection.recursionDetected ? 'Proportional to N recursion frames' : 'O(1) flat execution frame',
      summary: `Auxiliary RAM remains within ${inspection.spaceClass} boundary during peak lifecycle.`,
    },
    efficiency: {
      score: inspection.efficiencyScore,
      grade,
      tier,
      statusText: `${inspection.efficiencyScore}% Optimal Execution`,
      scalabilityRating: inspection.efficiencyScore > 75 ? 'Production Ready for High Concurrency' : 'Requires Optimization Before Scale',
    },
    chartData,
    loopDepth: inspection.loopDepth,
    recursionDetected: inspection.recursionDetected,
    allocationsDetected: inspection.allocations,
    suggestions: [inspection.suggestion],
  };
}
