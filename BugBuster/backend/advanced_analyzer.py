"""
Advanced Code Complexity & AST Analyzer for BugBuster.
Performs static code parsing using Python's standard `ast` module for Python code
and structural heuristic token analysis for other languages (JavaScript, C++, Java).
Estimates Big-O Time Complexity, Space Complexity, Efficiency Score, and actionable optimization suggestions.
"""

import ast
import re
from typing import Dict, Any, List, Tuple


class PythonASTVisitor(ast.NodeVisitor):
    """
    AST Visitor to inspect Python syntax trees for algorithmic complexity markers.
    """
    def __init__(self):
        self.max_loop_depth = 0
        self.current_loop_depth = 0
        self.function_defs = {}
        self.current_function = None
        self.recursive_calls = {}
        self.has_binary_search_pattern = False
        self.has_sorting_call = False
        self.has_nested_halving = False
        self.allocates_matrix = False
        self.allocates_linear_structures = 0
        self.has_hash_map = False

    def visit_FunctionDef(self, node):
        func_name = node.name
        self.function_defs[func_name] = node
        previous_func = self.current_function
        self.current_function = func_name
        self.recursive_calls[func_name] = 0

        self.generic_visit(node)
        self.current_function = previous_func

    def visit_For(self, node):
        self.current_loop_depth += 1
        if self.current_loop_depth > self.max_loop_depth:
            self.max_loop_depth = self.current_loop_depth

        self._check_comprehension_and_ranges(node)
        self.generic_visit(node)
        self.current_loop_depth -= 1

    def visit_While(self, node):
        self.current_loop_depth += 1
        if self.current_loop_depth > self.max_loop_depth:
            self.max_loop_depth = self.current_loop_depth

        self.generic_visit(node)
        self.current_loop_depth -= 1

    def visit_Call(self, node):
        # 1. Detect recursive function calls
        if isinstance(node.func, ast.Name):
            called_name = node.func.id
            if self.current_function and called_name == self.current_function:
                self.recursive_calls[self.current_function] = (
                    self.recursive_calls.get(self.current_function, 0) + 1
                )
            
            # Built-in complexity indicators
            if called_name in ("sorted", "sort"):
                self.has_sorting_call = True
            elif called_name in ("dict", "set"):
                self.has_hash_map = True
                self.allocates_linear_structures += 1
            elif called_name in ("list", "range"):
                self.allocates_linear_structures += 1

        elif isinstance(node.func, ast.Attribute):
            attr_name = node.func.attr
            if attr_name in ("sort",):
                self.has_sorting_call = True
            elif attr_name in ("append", "extend", "insert"):
                self.allocates_linear_structures += 1

        self.generic_visit(node)

    def visit_BinOp(self, node):
        # Check for halving or doubling division (// 2 or >> 1), classic binary search / divide and conquer
        if isinstance(node.op, (ast.FloorDiv, ast.RShift, ast.Div)):
            if isinstance(node.right, ast.Constant) and node.right.value == 2:
                self.has_binary_search_pattern = True
        self.generic_visit(node)

    def visit_ListComp(self, node):
        # Check for nested list comprehension (2D matrix allocation: [[0]*n for _ in range(n)])
        generators = len(node.generators)
        if generators >= 2 or isinstance(node.elt, (ast.ListComp, ast.List)):
            self.allocates_matrix = True
        else:
            self.allocates_linear_structures += 1
        self.generic_visit(node)

    def _check_comprehension_and_ranges(self, node):
        # Detect if nested loop iterates over matrix or slice
        pass


def analyze_python_code(code: str) -> Dict[str, Any]:
    """
    Parses and evaluates Python code using the official AST compiler.
    """
    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        # Fallback to heuristic analysis if user code is incomplete or a partial snippet
        return analyze_heuristically(code, "python", syntax_error=str(e))

    visitor = PythonASTVisitor()
    visitor.visit(tree)

    loop_depth = visitor.max_loop_depth
    is_recursive = any(count > 0 for count in visitor.recursive_calls.values())
    max_branching = max(visitor.recursive_calls.values(), default=0)

    # Complexity estimation logic
    time_complexity = "O(1)"
    space_complexity = "O(1)"
    efficiency_score = 95
    suggestions = []

    # 1. Evaluate Time Complexity
    if max_branching >= 2 and is_recursive and not visitor.has_binary_search_pattern:
        time_complexity = "O(2ⁿ)"
        efficiency_score = 22
        suggestions.append(
            "Exponential recursive tree detected (multiple recursive calls per stack frame). "
            "Apply memoization via `@functools.lru_cache` or convert to iterative dynamic programming (DP) for O(N) time."
        )
    elif loop_depth >= 3:
        time_complexity = "O(N³)"
        efficiency_score = 35
        suggestions.append(
            "Cubic nested loop structure (3 levels deep). Consider Strassen's algorithm or vectorized NumPy operations."
        )
    elif loop_depth == 2:
        time_complexity = "O(N²)"
        efficiency_score = 48
        suggestions.append(
            "Quadratic bottleneck: 2 levels of nested loops detected. "
            "Replace the inner linear scan with an O(1) Hash Map or Set lookup to achieve linear O(N) runtime."
        )
    elif visitor.has_sorting_call:
        time_complexity = "O(N log N)"
        efficiency_score = 82
        suggestions.append(
            "Sorting operation detected (O(N log N) Timsort). If keys are within a bounded integer range, consider Counting Sort for O(N)."
        )
    elif loop_depth == 1 and visitor.has_binary_search_pattern:
        time_complexity = "O(log N)"
        efficiency_score = 94
        suggestions.append(
            "Optimal logarithmic search pattern detected (interval halving). Code is highly scalable."
        )
    elif loop_depth == 1:
        time_complexity = "O(N)"
        efficiency_score = 88
        suggestions.append(
            "Linear traversal O(N). Efficient for single-pass iterations. Use generators where appropriate to conserve memory."
        )
    elif visitor.has_binary_search_pattern and is_recursive:
        time_complexity = "O(log N)"
        efficiency_score = 94
        suggestions.append("Logarithmic divide-and-conquer recursion detected. Well-optimized.")
    else:
        time_complexity = "O(1)"
        efficiency_score = 98
        suggestions.append("Constant time complexity O(1). Immediate computational response.")

    # 2. Evaluate Space Complexity
    if visitor.allocates_matrix:
        space_complexity = "O(N²)"
        efficiency_score -= 10
        suggestions.append("2D matrix or nested collection buffer detected. Space complexity scales quadratically O(N²).")
    elif is_recursive:
        space_complexity = "O(N)" if time_complexity != "O(log N)" else "O(log N)"
        suggestions.append(f"Call stack allocation proportional to recursion depth ({space_complexity}).")
    elif visitor.allocates_linear_structures > 0:
        space_complexity = "O(N)"
    else:
        space_complexity = "O(1)"

    if not suggestions:
        suggestions.append("Code demonstrates clean algorithmic efficiency and optimal bounds.")

    return {
        "time_complexity": time_complexity,
        "space_complexity": space_complexity,
        "efficiency_score": max(5, min(100, efficiency_score)),
        "suggestions": suggestions,
        "loop_depth": loop_depth,
        "is_recursive": is_recursive,
    }


def analyze_heuristically(code: str, language: str, syntax_error: str = None) -> Dict[str, Any]:
    """
    Fast regex and heuristic structural analyzer for JavaScript, TypeScript, C++, Java,
    or partial Python snippets.
    """
    clean_code = re.sub(r'//.*|/\*[\s\S]*?\*/|#.*', '', code)
    
    # 1. Count nested loops
    loop_matches = list(re.finditer(r'\b(for|while)\s*\(', clean_code))
    python_loops = list(re.finditer(r'^\s*(for|while)\s+', code, flags=re.MULTILINE))
    
    total_loops = max(len(loop_matches), len(python_loops))
    
    # Check indentation depth for nested loops in Python or brace depth in C-like languages
    max_nesting = 0
    current_nesting = 0
    for line in code.splitlines():
        trimmed = line.strip()
        if trimmed.startswith(('for ', 'while ', 'for(', 'while(')):
            current_nesting += 1
            max_nesting = max(max_nesting, current_nesting)
        elif '}' in line or (line.strip() == ''):
            current_nesting = max(0, current_nesting - 1)

    nesting = max(max_nesting, min(total_loops, 3))
    
    # 2. Check for recursion (function calling itself)
    func_names = re.findall(r'(?:def|function|void|int|auto)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(', code)
    is_recursive = False
    for fname in func_names:
        call_count = len(re.findall(rf'\b{fname}\s*\(', code))
        if call_count >= 2:
            is_recursive = True
            break

    # 3. Check for sorting & halving
    has_sort = bool(re.search(r'\.(sort|sorted|std::sort)\b', code))
    has_halving = bool(re.search(r'(//\s*2|/\s*2|>>\s*1)', code))
    has_2d_matrix = bool(re.search(r'\[\[.*\]\]|vector<vector<|int\[\]\[\]', code))

    time_complexity = "O(N)"
    space_complexity = "O(1)"
    efficiency_score = 80
    suggestions = []

    if is_recursive and not has_halving and nesting >= 1:
        time_complexity = "O(2ⁿ)"
        efficiency_score = 25
        suggestions.append("Branching recursion without memoization detected (O(2ⁿ)). Use dynamic programming table.")
    elif nesting >= 3:
        time_complexity = "O(N³)"
        efficiency_score = 30
        suggestions.append("Cubic O(N³) nested iterations detected. Re-architect with hash lookups or matrix optimization.")
    elif nesting == 2:
        time_complexity = "O(N²)"
        efficiency_score = 50
        suggestions.append("Quadratic O(N²) nested loops. Consider using a Hash Table / Map to eliminate the inner scan.")
    elif has_sort:
        time_complexity = "O(N log N)"
        efficiency_score = 82
        suggestions.append("Standard sorting routine O(N log N) identified.")
    elif has_halving:
        time_complexity = "O(log N)"
        efficiency_score = 94
        suggestions.append("Logarithmic O(log N) divide-and-conquer logic identified.")
    elif nesting == 1:
        time_complexity = "O(N)"
        efficiency_score = 88
        suggestions.append("Linear O(N) iteration. Execution scales directly with input size.")
    else:
        time_complexity = "O(1)"
        efficiency_score = 98
        suggestions.append("Constant O(1) operations detected.")

    if has_2d_matrix:
        space_complexity = "O(N²)"
        suggestions.append("Quadratic auxiliary space required for 2D matrix allocation.")
    elif is_recursive:
        space_complexity = "O(N)"
        suggestions.append("Call stack grows linearly with recursion depth.")
    elif 'new ' in code or 'malloc' in code or 'append' in code or 'push' in code:
        space_complexity = "O(N)"
        suggestions.append("Dynamic memory heap allocation detected O(N).")

    if syntax_error:
        suggestions.append(f"Note: Analyzed via structural heuristics ({syntax_error}).")

    return {
        "time_complexity": time_complexity,
        "space_complexity": space_complexity,
        "efficiency_score": efficiency_score,
        "suggestions": suggestions,
        "loop_depth": nesting,
        "is_recursive": is_recursive,
    }


def analyze_code_ast(code: str, language: str = "python") -> Dict[str, Any]:
    """
    Main entry point for static code analysis. Routes to Python AST analyzer
    or heuristic multi-language analyzer.
    """
    if not code or not code.strip():
        return {
            "time_complexity": "O(1)",
            "space_complexity": "O(1)",
            "efficiency_score": 100,
            "suggestions": ["Submit code to run complexity profiling."],
            "loop_depth": 0,
            "is_recursive": False,
        }

    lang = (language or "python").lower().strip()
    if lang == "python":
        return analyze_python_code(code)
    else:
        return analyze_heuristically(code, lang)
