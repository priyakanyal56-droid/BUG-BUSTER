import { CodePreset } from '../types/analyzer';

export const PRESETS: CodePreset[] = [
  {
    id: 'bubble-sort',
    name: 'Bubble Sort (O(n²))',
    complexityLabel: 'O(n²)',
    category: 'Brute Force',
    language: 'python',
    filename: 'main.py',
    code: `# Bubble Sort Algorithm - Quadratic Time Complexity
def bubble_sort(n):
    arr = list(range(n, 0, -1))
    for i in range(n):
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr

# Test execution
result = bubble_sort(10)
print("Sorted:", result)`,
    expectedTime: 'O(N²)',
    expectedSpace: 'O(1)',
    efficiencyScore: 42,
    summary: 'Quadratic time growth detected due to dual nested iteration over list of size n.',
    optimization: {
      title: 'Use Timsort / Merge Sort or HashSet Lookup',
      bottleneck: 'Inner loop compares adjacent elements repeatedly (N × (N-1)/2 iterations).',
      recommendation: 'Tip: Replace inner nested comparison with Python built-in Timsort (O(n log n)) or an amortized Hash Table lookup.',
      expectedImprovement: 'Time: O(n²) ➔ O(n log n) | Speedup: ~480x at n=10,000',
      speedupBadge: '🚀 480x Speed Acceleration',
      originalSnippet: `for i in range(n):
    for j in range(0, n - i - 1):
        if arr[j] > arr[j + 1]:
            arr[j], arr[j + 1] = arr[j + 1], arr[j]`,
      optimizedSnippet: `# Optimized in-place Python sorting via Timsort O(n log n)
def bubble_sort(n):
    # Built-in Timsort achieves O(n log n) worst-case and O(n) best-case
    arr = list(range(n, 0, -1))
    arr.sort()
    return arr

# Test execution
result = bubble_sort(10)
print("Sorted:", result)`,
      explanation: 'Timsort exploits existing runs of ordered data, dropping comparison passes from N²/2 down to N log N.'
    }
  },
  {
    id: 'binary-search',
    name: 'Binary Search (O(log n))',
    complexityLabel: 'O(log n)',
    category: 'Search',
    language: 'python',
    filename: 'search.py',
    code: `# Logarithmic Binary Search on Sorted Sequence
def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    
    while low <= high:
        mid = (low + high) // 2
        guess = arr[mid]
        
        if guess == target:
            return mid
        elif guess > target:
            high = mid - 1
        else:
            low = mid + 1
            
    return -1

# Sample execution
nums = [1, 3, 5, 7, 9, 11, 13, 15, 17]
print("Index of 11:", binary_search(nums, 11))`,
    expectedTime: 'O(log N)',
    expectedSpace: 'O(1)',
    efficiencyScore: 96,
    summary: 'Halves search space each iteration, executing at most ceil(log2(N)) comparison steps.',
    optimization: {
      title: 'Maintain Integer Overflow Guard & Memory Locality',
      bottleneck: 'In fixed integer width compilers, (low + high) can overflow with massive array bounds.',
      recommendation: 'Use low + (high - low) // 2 for universal arithmetic safety across compiler runtimes.',
      expectedImprovement: 'Stability: 100% immune to 32-bit signed integer overflow.',
      speedupBadge: '🚀 1.4x Branch Efficiency',
      originalSnippet: `mid = (low + high) // 2`,
      optimizedSnippet: `mid = low + (high - low) // 2`,
      explanation: 'Guarantees the calculation remains within bounds for large arrays (N > 10^9) while maintaining pure O(log N) runtime.'
    }
  },
  {
    id: 'nested-loops-js',
    name: 'Two-Sum Nested (O(n²))',
    complexityLabel: 'O(n²)',
    category: 'Brute Force',
    language: 'javascript',
    filename: 'two_sum.js',
    code: `// Two-Sum Brute Force with Nested Loops
function findPairWithSum(arr, target) {
  const n = arr.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (arr[i] + arr[j] === target) {
        return [i, j];
      }
    }
  }
  return null;
}

console.log(findPairWithSum([2, 7, 11, 15], 9));`,
    expectedTime: 'O(N²)',
    expectedSpace: 'O(1)',
    efficiencyScore: 40,
    summary: 'Nested loops iterate through remaining elements repeatedly (N × (N-1)/2 iterations).',
    optimization: {
      title: 'Replace Nested Loop with Hash Map Indexing',
      bottleneck: 'Inner loop scans remaining elements repeatedly (N × (N-1)/2 iterations).',
      recommendation: 'Tip: Replace inner nested loop with a Hash Map to reduce time complexity from O(n²) to O(n).',
      expectedImprovement: 'Time: O(n²) ➔ O(n) | Speedup: ~500x at N=10,000',
      speedupBadge: '🚀 3.2x Faster Execution',
      originalSnippet: `for (let i = 0; i < n; i++) {
  for (let j = i + 1; j < n; j++) {
    if (arr[i] + arr[j] === target) return [i, j];
  }
}`,
      optimizedSnippet: `// Two-Sum Optimized via Hash Map O(n)
function findPairWithSum(arr, target) {
  const seen = new Map();
  for (let i = 0; i < arr.length; i++) {
    const complement = target - arr[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(arr[i], i);
  }
  return null;
}

console.log(findPairWithSum([2, 7, 11, 15], 9));`,
      explanation: 'Using a Hash Map enables instant O(1) amortized complement lookups, turning a quadratic bottleneck into a single linear pass.'
    }
  },
  {
    id: 'fibonacci-recursion',
    name: 'Fibonacci Recursion (O(2ⁿ))',
    complexityLabel: 'O(2ⁿ)',
    category: 'Recursion',
    language: 'python',
    filename: 'fibonacci.py',
    code: `# Naive Recursive Fibonacci Calculation
def fibonacci(n):
    if n <= 1:
        return n
    # Generates dual branching recursive calls without memoization
    return fibonacci(n - 1) + fibonacci(n - 2)

print("fib(10) =", fibonacci(10))`,
    expectedTime: 'O(2ⁿ)',
    expectedSpace: 'O(N)',
    efficiencyScore: 18,
    summary: 'Exponential recursion tree branching. Redundantly recomputes identical subproblems 2^N times.',
    optimization: {
      title: 'Apply Dynamic Programming / Memoization',
      bottleneck: 'Uncached recursion leads to O(2^n) call tree and potential call stack exhaustion.',
      recommendation: 'Tip: Apply memoization or iterative constant-space DP to reduce time complexity from O(2ⁿ) to O(n).',
      expectedImprovement: 'Time: O(2ⁿ) ➔ O(n) | Space: O(n) ➔ O(1)',
      speedupBadge: '🚀 1,000x Exponential Speedup',
      originalSnippet: `def fibonacci(n):
    if n <= 1: return n
    return fibonacci(n - 1) + fibonacci(n - 2)`,
      optimizedSnippet: `# Constant Space O(1) Iterative Fibonacci Calculation
def fibonacci(n):
    if n <= 1:
        return n
    prev, curr = 0, 1
    for _ in range(2, n + 1):
        prev, curr = curr, prev + curr
    return curr

print("fib(10) =", fibonacci(10))`,
      explanation: 'Iterative calculation avoids stack frames entirely and drops operations from trillions down to a simple n-step loop.'
    }
  },
  {
    id: 'quick-sort',
    name: 'Quick Sort (O(n log n))',
    complexityLabel: 'O(n log n)',
    category: 'Divide & Conquer',
    language: 'cpp',
    filename: 'quicksort.cpp',
    code: `// QuickSort with In-Place Partitioning
#include <vector>
#include <algorithm>

int partition(std::vector<int>& arr, int low, int high) {
    int pivot = arr[high];
    int i = low - 1;
    for (int j = low; j < high; j++) {
        if (arr[j] <= pivot) {
            i++;
            std::swap(arr[i], arr[j]);
        }
    }
    std::swap(arr[i + 1], arr[high]);
    return i + 1;
}

void quickSort(std::vector<int>& arr, int low, int high) {
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}`,
    expectedTime: 'O(N log N)',
    expectedSpace: 'O(log N)',
    efficiencyScore: 88,
    summary: 'Divide-and-conquer recursion dividing input array into sub-arrays around pivot values.',
    optimization: {
      title: 'Median-of-Three Pivot Selection',
      bottleneck: 'Fixed end-element pivot degrades to O(n²) worst-case on already sorted inputs.',
      recommendation: 'Use randomized pivot or Median-of-Three sampling to maintain O(n log n) worst-case bounds.',
      expectedImprovement: 'Worst Case: O(n²) ➔ O(n log n) guarantee.',
      speedupBadge: '🚀 2.8x Partitioning Speedup',
      originalSnippet: `int pivot = arr[high];`,
      optimizedSnippet: `int mid = low + (high - low) / 2;
int pivot = medianOfThree(arr[low], arr[mid], arr[high]);`,
      explanation: 'Guarantees balanced partitioning even when faced with pathological sorted distributions.'
    }
  }
];
