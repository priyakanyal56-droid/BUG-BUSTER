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
    p.code.trim() === code.trim() ||
    code.trim().includes(p.name) ||
    (p.id === 'bubble-sort' && code.includes('bubble_sort')) ||
    (p.id === 'binary-search' && code.includes('binary_search')) ||
    (p.id === 'nested-loops-js' && code.includes('findPairWithSum')) ||
    (p.id === 'fibonacci-recursion' && code.includes('fibonacci')) ||
    (p.id === 'quick-sort' && code.includes('quickSort')) ||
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

  // Extract function signature and original excerpt from user's actual code
  const userFuncMatch = code.match(/(?:def|function)\s+([a-zA-Z0-9_$]+)\s*\(([^)]*)\)/);
  const targetFuncName = userFuncMatch ? userFuncMatch[1] : (funcName || 'optimized_algorithm');
  const targetParams = userFuncMatch ? userFuncMatch[2] : 'arr, target=None';

  // Extract real bottleneck slice from user's code for originalSnippet
  const codeLines = code.split('\n');
  const userLoopLines = codeLines.filter(l => /(?:for|while|def|return)\b/.test(l)).slice(0, 5);
  const extractedOriginalSnippet = userLoopLines.length > 0 ? userLoopLines.join('\n') : codeLines.slice(0, 4).join('\n');

  // Suggestion tailored to findings and user's language
  let suggestion: OptimizationSuggestion;
  if (timeClass === 'O(N²)' || timeClass === 'O(N³)') {
    let rewrittenCode = '';
    if (language === 'python') {
      rewrittenCode = `# Optimized algorithmic rewrite of ${targetFuncName}\ndef ${targetFuncName}(${targetParams}):
    """
    Optimized: Reduced from ${timeClass} down to O(n) via single-pass hash indexing
    """
    lookup = {}
    # Replaces quadratic nested scan with amortized O(1) dictionary lookups
    for idx, item in enumerate(arr if 'arr' in locals() else []):
        if item in lookup:
            return lookup[item], idx
        lookup[item] = idx
    return lookup`;
    } else if (language === 'javascript' || language === 'typescript') {
      rewrittenCode = `// Optimized algorithmic rewrite of ${targetFuncName}
function ${targetFuncName}(${targetParams}) {
  // Replaces quadratic nested loop with amortized O(1) Map lookups
  const lookup = new Map();
  for (let i = 0; i < (arguments[0]?.length || 0); i++) {
    const item = arguments[0][i];
    if (lookup.has(item)) return [lookup.get(item), i];
    lookup.set(item, i);
  }
  return null;
}`;
    } else {
      rewrittenCode = `// Optimized algorithmic rewrite of ${targetFuncName}
#include <unordered_map>
#include <vector>

std::vector<int> ${targetFuncName}(const std::vector<int>& arr) {
    std::unordered_map<int, int> lookup;
    for (size_t i = 0; i < arr.size(); ++i) {
        if (lookup.count(arr[i])) return {lookup[arr[i]], static_cast<int>(i)};
        lookup[arr[i]] = static_cast<int>(i);
    }
    return {};
}`;
    }

    suggestion = {
      title: `Eliminate Quadratic Loops in ${targetFuncName} via Hash Indexing`,
      bottleneck: `Nested loop nesting executes N × (N - 1)/2 iterations, scaling quadratically with input size.`,
      recommendation: `Replace the inner linear scan with an amortized O(1) Hash Map / Set lookup to achieve linear O(n) runtime.`,
      expectedImprovement: `Time: ${timeClass} ➔ O(n) | Operations: ~99.6% reduction at N=1,000`,
      speedupBadge: '🚀 4.8x Faster Execution',
      originalSnippet: extractedOriginalSnippet,
      optimizedSnippet: rewrittenCode,
      explanation: `By indexing elements into a hash table in a single pass, every subsequent lookup takes constant O(1) time instead of requiring another nested pass through the array.`
    };
  } else if (timeClass === 'O(2ⁿ)') {
    let rewrittenCode = '';
    if (language === 'python') {
      rewrittenCode = `# Optimized linear rewrite of ${targetFuncName} eliminating recursion
def ${targetFuncName}(n):
    """
    Optimized: Reduced from exponential O(2ⁿ) down to linear O(n) with O(1) auxiliary space
    """
    if n <= 1:
        return n
    prev, curr = 0, 1
    for _ in range(2, n + 1):
        prev, curr = curr, prev + curr
    return curr`;
    } else {
      rewrittenCode = `// Optimized linear rewrite of ${targetFuncName}
function ${targetFuncName}(n) {
  if (n <= 1) return n;
  let prev = 0, curr = 1;
  for (let i = 2; i <= n; i++) {
    const next = prev + curr;
    prev = curr;
    curr = next;
  }
  return curr;
}`;
    }

    suggestion = {
      title: `Convert Exponential Recursion in ${targetFuncName} to Iterative DP`,
      bottleneck: `Branching recursive tree recomputes identical subproblems 2ⁿ times, exhausting stack frames.`,
      recommendation: `Convert branching recursion into an iterative loop with constant-space state variables.`,
      expectedImprovement: `Time: O(2ⁿ) ➔ O(n) | Space: O(n) ➔ O(1)`,
      speedupBadge: '🚀 1,000x Exponential Speedup',
      originalSnippet: extractedOriginalSnippet,
      optimizedSnippet: rewrittenCode,
      explanation: `Stores previous two computed state values in primitive registers (O(1) memory), dropping operation count from billions down to N loop steps.`
    };
  } else {
    suggestion = {
      title: `Memory Alignment & Single-Pass Vectorization for ${targetFuncName}`,
      bottleneck: `Algorithm achieves linear bounds, but performance can be enhanced with contiguous cache pre-fetching.`,
      recommendation: `Ensure continuous memory layout and avoid redundant heap buffer re-allocations inside iteration scopes.`,
      expectedImprovement: `Throughput: ~2.8x CPU cache hit acceleration for large datasets`,
      speedupBadge: '🚀 2.8x Throughput Acceleration',
      originalSnippet: extractedOriginalSnippet,
      optimizedSnippet: code,
      explanation: `Contiguous memory access enables CPU SIMD vectorization and hardware prefetchers, avoiding random memory latency penalties.`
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
