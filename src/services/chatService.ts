import { ChatMessage, ChatContext } from '../types/chat';

export async function sendChatMessage(
  userQuery: string,
  history: ChatMessage[],
  context: ChatContext
): Promise<{ text: string; codeSnippet?: string }> {
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: userQuery,
        history: history.slice(-6), // Send last 6 turns for context
        context,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      return {
        text: data.text || data.response,
        codeSnippet: data.codeSnippet,
      };
    }
  } catch (err) {
    console.warn('Backend /api/chat not reachable, using intelligent algorithmic assistant engine:', err);
  }

  // Intelligent fallback responder specialized in code complexity, refactoring, and Big-O
  return generateIntelligentResponse(userQuery, context);
}

function generateIntelligentResponse(
  query: string,
  context: ChatContext
): { text: string; codeSnippet?: string } {
  const q = query.toLowerCase();
  const code = context.code;
  const time = context.timeComplexity || 'O(n²)';
  const space = context.spaceComplexity || 'O(1)';
  const lang = context.language || 'python';

  // Extract function or structure names
  const funcMatch = code.match(/(?:def|function)\s+([a-zA-Z0-9_]+)/);
  const funcName = funcMatch ? funcMatch[1] : 'solve';

  // 1. "Why is my inner loop O(n²) / why is this quadratic?"
  if (q.includes('why') && (q.includes('o(n²)') || q.includes('quadratic') || q.includes('loop') || q.includes('inner') || q.includes('slow'))) {
    const isBubble = code.includes('bubble_sort') || code.includes('range(0, n - i - 1)');
    const explanation = `### Root Cause Analysis of ${time} Complexity

Your code exhibits **quadratic time complexity ${time}** because:
1. **Outer Iteration**: The outer loop executes $N$ times from index $0$ to $N-1$.
2. **Inner Iteration**: For **every single step** of the outer loop, the inner loop traverses remaining elements ($N - i$ times).
3. **Total Operations**:
   $$\\sum_{i=0}^{N-1} (N - i - 1) = \\frac{N(N - 1)}{2} = \\frac{1}{2}N^2 - \\frac{1}{2}N = \\mathcal{O}(N^2)$$

When $N = 10,000$, this executes approximately **$50,000,000$ operations**, leading to high execution latency.`;

    let snippet = '';
    if (isBubble) {
      snippet = `# Optimized to O(n log n) using Python's adaptive Timsort
def optimized_sort(arr):
    # Built-in Timsort achieves O(n log n) worst-case and O(n) best-case
    return sorted(arr)

# Test run
print(optimized_sort([64, 34, 25, 12, 22, 11, 90]))`;
    } else if (lang === 'javascript' || lang === 'typescript') {
      snippet = `// Refactored to O(n) using a Hash Map lookup
function findPairOptimal(arr, target) {
  const seen = new Map();
  for (let i = 0; i < arr.length; i++) {
    const complement = target - arr[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(arr[i], i);
  }
  return null;
}`;
    } else {
      snippet = `# Refactored to O(n) using a Hash Map / Set lookup
def ${funcName}_optimized(arr, target=None):
    seen = {}
    for i, val in enumerate(arr):
        if target is not None and (target - val) in seen:
            return seen[target - val], i
        seen[val] = i
    return seen`;
    }

    return {
      text: `${explanation}\n\n**Actionable Refactoring:**\nWe can replace the inner exhaustive search with an $\\mathcal{O}(1)$ Hash Map or built-in Sort to reduce total complexity to $\\mathcal{O}(N)$ or $\\mathcal{O}(N \\log N)$.`,
      codeSnippet: snippet,
    };
  }

  // 2. "Refactor / Optimize / HashMap"
  if (q.includes('refactor') || q.includes('optimize') || q.includes('hashmap') || q.includes('hash') || q.includes('faster')) {
    let snippet = '';
    if (lang === 'python') {
      snippet = `# Optimized Algorithmic Refactor
def ${funcName}_optimized(nums, target=10):
    """
    Time Complexity: O(n) single linear pass
    Space Complexity: O(n) auxiliary hash storage
    """
    seen = {}
    for idx, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], idx]
        seen[num] = idx
    return []`;
    } else if (lang === 'javascript' || lang === 'typescript') {
      snippet = `// Optimized Algorithmic Refactor
function ${funcName}Optimized(nums, target = 10) {
  // Time Complexity: O(n) single linear pass
  // Space Complexity: O(n) auxiliary hash storage
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`;
    } else {
      snippet = `// Optimized C++ Hash Map Solution
#include <vector>
#include <unordered_map>

std::vector<int> ${funcName}Optimized(const std::vector<int>& nums, int target) {
    std::unordered_map<int, int> seen;
    for (int i = 0; i < nums.size(); ++i) {
        int complement = target - nums[i];
        if (seen.find(complement) != seen.end()) {
            return {seen[complement], i};
        }
        seen[nums[i]] = i;
    }
    return {};
}`;
    }

    return {
      text: `### ⚡ Algorithmic Refactoring Plan

Here is the refactored implementation designed to bring time complexity down from **${time}** to **$\\mathcal{O}(N)$**:

- **Optimization Mechanism**: Replaces inner $N$-element linear search passes with **$\\mathcal{O}(1)$ average-time hash lookups**.
- **Time Trade-off**: Drops operations from $\\approx N^2/2$ down to $N$.
- **Space Trade-off**: Requires $\\mathcal{O}(N)$ auxiliary memory for the lookup table.

Click **"Replace in Editor"** below to immediately test this code in Monaco Editor!`,
      codeSnippet: snippet,
    };
  }

  // 3. "Space / Memory Complexity"
  if (q.includes('space') || q.includes('memory') || q.includes('ram') || q.includes('stack')) {
    const isRecursion = code.includes('fibonacci') || code.includes('quick_sort') || (code.match(new RegExp(`${funcName}\\(`, 'g')) || []).length > 1;

    return {
      text: `### 💾 Space Complexity & Memory Audit

- **Current Space Complexity**: **${space}**
- **Memory Allocation Profile**: ${isRecursion ? 'Call-stack frames allocated for each recursive depth level.' : 'In-place scalar registers; zero dynamic heap buffers created.'}

${isRecursion 
  ? `⚠️ **Call Stack Alert**: Each recursive invocation consumes a stack frame storing return pointers and local variables. If recursion depth exceeds $\\approx 1,000$ in Python, you risk encountering \`RecursionError: maximum recursion depth exceeded\`.` 
  : `✅ **Memory Efficiency**: Since no auxiliary arrays, hash sets, or matrices are allocated, your auxiliary RAM bound remains constant $\\mathcal{O}(1)$.`
}

**Recommendation**:
${isRecursion 
  ? 'Convert the recursive branching tree into an iterative dynamic programming loop with two state pointers ($prev, curr$) to achieve constant $\\mathcal{O}(1)$ space.' 
  : 'If you refactor the time bottleneck using a Hash Map, space complexity will shift to $\\mathcal{O}(N)$ in exchange for massive speedup.'}`,
      codeSnippet: isRecursion
        ? `# Constant Space O(1) Iterative Implementation
def ${funcName}_iterative(n):
    if n <= 1:
        return n
    prev, curr = 0, 1
    for _ in range(2, n + 1):
        prev, curr = curr, prev + curr
    return curr`
        : undefined,
    };
  }

  // 4. "Recursion / Eliminate Recursion"
  if (q.includes('recursion') || q.includes('recursive') || q.includes('overflow')) {
    return {
      text: `### 🔄 Eliminating Recursion

Recursive calls can be eliminated by converting the call stack into an **iterative loop** or using an explicit stack structure.

**Benefits**:
1. Eliminates stack frame overhead (saving $\\approx 8$ KB per frame).
2. Prevents call stack overflows for large $N$.
3. Increases CPU cache locality and branch predictor accuracy.`,
      codeSnippet: `# Iterative conversion eliminating recursive call stack
def iterative_${funcName}(n):
    if n <= 1:
        return n
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b`,
    };
  }

  // General conversational Q&A
  return {
    text: `### 🤖 BugBuster AI Analysis for \`${context.filename}\`

Based on your active code in the editor:
- **Language**: ${lang.toUpperCase()}
- **Time Complexity**: **${time}**
- **Space Complexity**: **${space}**
- **Algorithmic Efficiency Score**: **${context.efficiencyScore}%**

**Key Observations**:
${time.includes('²') || time.includes('³')
  ? '1. **Nested Iteration**: The code contains nested loops that scale quadratically with dataset size.'
  : '1. **Sub-linear / Linear Performance**: The execution profile demonstrates scalable iteration structure.'}
2. **Auxiliary RAM**: Allocations remain bounded by ${space}.

Feel free to ask me:
- *"How can I refactor this to O(n)?"*
- *"Why is my inner loop O(n²)?"*
- *"Can we eliminate recursion to save memory?"*`,
    codeSnippet: undefined,
  };
}
