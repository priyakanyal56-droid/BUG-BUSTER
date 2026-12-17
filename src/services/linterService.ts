import { SupportedLanguage } from '../types/analyzer';
import { EditorProblem } from '../types/problems';

/**
 * Real-time Multi-Language Static Syntax & Error Linter for BugBuster.
 * Evaluates code in real-time, detecting syntax errors, delimiter mismatches,
 * indentation anomalies, invalid operators, and code performance smells.
 */
export function lintCode(
  code: string,
  language: SupportedLanguage,
  filename: string
): EditorProblem[] {
  if (!code || !code.trim()) {
    return [];
  }

  const problems: EditorProblem[] = [];
  const lines = code.split('\n');

  switch (language) {
    case 'python':
      lintPython(code, lines, filename, problems);
      break;
    case 'javascript':
    case 'typescript':
      lintJavaScript(code, lines, filename, problems);
      break;
    case 'cpp':
    case 'java':
      lintCStyle(code, lines, filename, problems, language);
      break;
    default:
      lintGenericDelimiters(code, lines, filename, problems);
      break;
  }

  // Common cross-language performance & complexity linting
  lintPerformanceSmells(code, lines, filename, problems);

  // Sort by line number ascending, then column ascending
  return problems.sort((a, b) => {
    if (a.line !== b.line) return a.line - b.line;
    return a.column - b.column;
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Python Linter
// ─────────────────────────────────────────────────────────────────────────────
function lintPython(
  code: string,
  lines: string[],
  filename: string,
  problems: EditorProblem[]
) {
  // Check delimiters and strings
  lintDelimitersAndQuotes(code, lines, filename, problems, '#', 'python');

  let usesTabs = false;
  let usesSpaces = false;
  let prevHeaderLine: { lineNum: number; indent: number; keyword: string } | null = null;

  const headerRegex = /^\s*(def\s+[a-zA-Z_][a-zA-Z0-9_]*\s*\(.*?\)|class\s+[a-zA-Z_][a-zA-Z0-9_]*(\s*\(.*?\))?|if\b|elif\b|else\b|for\b|while\b|try\b|except\b|finally\b|with\b|async\s+def\b|async\s+for\b|async\s+with\b)/;

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;
    const trimmed = lineText.trim();
    if (!trimmed || trimmed.startsWith('#')) return;

    // Check indentation type
    const leadingWhitespace = lineText.match(/^[ \t]*/)?.[0] || '';
    if (leadingWhitespace.includes('\t')) usesTabs = true;
    if (leadingWhitespace.includes(' ')) usesSpaces = true;

    const currentIndent = leadingWhitespace.length;

    // 1. Check Indentation after colon header
    if (prevHeaderLine) {
      if (currentIndent <= prevHeaderLine.indent) {
        problems.push({
          id: `py-indent-${lineNum}`,
          severity: 'error',
          source: 'Python Syntax',
          codeRule: 'E0002 · IndentationError',
          message: `IndentationError: expected an indented block after '${prevHeaderLine.keyword}' statement on line ${prevHeaderLine.lineNum}`,
          line: lineNum,
          column: Math.max(1, currentIndent + 1),
          endColumn: currentIndent + 5,
          filename,
          snippet: lineText.trim(),
          suggestion: `Indent this line by at least 4 spaces to place it inside the '${prevHeaderLine.keyword}' block.`,
        });
      }
      prevHeaderLine = null;
    }

    // 2. Check for missing colon on control structures
    const cleanWithoutComment = lineText.replace(/#.*$/, '').trimEnd();
    if (headerRegex.test(cleanWithoutComment)) {
      if (!cleanWithoutComment.endsWith(':')) {
        const keywordMatch = cleanWithoutComment.match(/^\s*([a-zA-Z_]+)/);
        const keyword = keywordMatch ? keywordMatch[1] : 'statement';
        problems.push({
          id: `py-colon-${lineNum}`,
          severity: 'error',
          source: 'Python Syntax',
          codeRule: 'E0001 · SyntaxError',
          message: `SyntaxError: expected ':' after '${keyword}' statement header`,
          line: lineNum,
          column: cleanWithoutComment.length,
          endColumn: cleanWithoutComment.length + 1,
          filename,
          snippet: cleanWithoutComment,
          suggestion: `Add a colon ':' at the end of line ${lineNum}`,
        });
      } else {
        // Record as header line expecting indented body
        const keywordMatch = cleanWithoutComment.match(/^\s*([a-zA-Z_]+)/);
        prevHeaderLine = {
          lineNum,
          indent: currentIndent,
          keyword: keywordMatch ? keywordMatch[1] : 'block',
        };
      }
    }

    // 3. Check for illegal operators
    // === or !==
    const tripleEq = cleanWithoutComment.indexOf('===');
    if (tripleEq !== -1) {
      problems.push({
        id: `py-triple-eq-${lineNum}`,
        severity: 'error',
        source: 'Python Syntax',
        codeRule: 'E0003 · SyntaxError',
        message: "SyntaxError: Python uses '==' for equality instead of '==='",
        line: lineNum,
        column: tripleEq + 1,
        endColumn: tripleEq + 4,
        filename,
        suggestion: "Replace '===' with '=='",
      });
    }

    const bangEqEq = cleanWithoutComment.indexOf('!==');
    if (bangEqEq !== -1) {
      problems.push({
        id: `py-bang-eq-${lineNum}`,
        severity: 'error',
        source: 'Python Syntax',
        codeRule: 'E0003 · SyntaxError',
        message: "SyntaxError: Python uses '!=' for inequality instead of '!=='",
        line: lineNum,
        column: bangEqEq + 1,
        endColumn: bangEqEq + 4,
        filename,
        suggestion: "Replace '!==' with '!='",
      });
    }

    // && or ||
    if (/\s+&&\s+/.test(cleanWithoutComment)) {
      const pos = cleanWithoutComment.search(/\s+&&\s+/);
      problems.push({
        id: `py-and-op-${lineNum}`,
        severity: 'error',
        source: 'Python Syntax',
        codeRule: 'E0004 · SyntaxError',
        message: "SyntaxError: Python uses 'and' operator instead of '&&'",
        line: lineNum,
        column: pos + 2,
        endColumn: pos + 4,
        filename,
        suggestion: "Replace '&&' with 'and'",
      });
    }

    if (/\s+\|\|\s+/.test(cleanWithoutComment)) {
      const pos = cleanWithoutComment.search(/\s+\|\|\s+/);
      problems.push({
        id: `py-or-op-${lineNum}`,
        severity: 'error',
        source: 'Python Syntax',
        codeRule: 'E0004 · SyntaxError',
        message: "SyntaxError: Python uses 'or' operator instead of '||'",
        line: lineNum,
        column: pos + 2,
        endColumn: pos + 4,
        filename,
        suggestion: "Replace '||' with 'or'",
      });
    }

    // ++ or --
    if (/([a-zA-Z0-9_]+)\s*(\+\+|--)/.test(cleanWithoutComment)) {
      const match = cleanWithoutComment.match(/([a-zA-Z0-9_]+)\s*(\+\+|--)/);
      if (match && match.index !== undefined) {
        problems.push({
          id: `py-inc-op-${lineNum}`,
          severity: 'error',
          source: 'Python Syntax',
          codeRule: 'E0005 · SyntaxError',
          message: `SyntaxError: Python does not support '${match[2]}'. Use '${match[1]} ${match[2] === '++' ? '+=' : '-='} 1'`,
          line: lineNum,
          column: match.index + 1,
          endColumn: match.index + match[0].length + 1,
          filename,
          suggestion: `Use '${match[1]} ${match[2] === '++' ? '+=' : '-='} 1' instead`,
        });
      }
    }

    // 4. Check for bare except:
    if (/^\s*except\s*:/.test(cleanWithoutComment)) {
      const col = cleanWithoutComment.indexOf('except');
      problems.push({
        id: `py-bare-except-${lineNum}`,
        severity: 'warning',
        source: 'Pylint',
        codeRule: 'W0702 · bare-except',
        message: "W0702: Bare 'except:' clause catches all exceptions including SystemExit and KeyboardInterrupt. Catch 'Exception' instead.",
        line: lineNum,
        column: col + 1,
        endColumn: col + 7,
        filename,
        suggestion: "Replace with 'except Exception:'",
      });
    }
  });

  // Check mixed indentation
  if (usesTabs && usesSpaces) {
    problems.push({
      id: 'py-mixed-indent',
      severity: 'warning',
      source: 'Pylint',
      codeRule: 'W0312 · mixed-indentation',
      message: 'W0312: Found mixed tabs and spaces for indentation in file. PEP 8 recommends using 4 spaces exclusively.',
      line: 1,
      column: 1,
      filename,
      suggestion: 'Convert all tabs to 4 spaces.',
    });
  }

  // Check for unused variables in Python
  checkUnusedVariables(code, filename, problems, 'python');
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. JavaScript & TypeScript Linter
// ─────────────────────────────────────────────────────────────────────────────
function lintJavaScript(
  code: string,
  lines: string[],
  filename: string,
  problems: EditorProblem[]
) {
  lintDelimitersAndQuotes(code, lines, filename, problems, '//', 'js');

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;
    const clean = lineText.replace(/\/\/.*$/, '').trim();
    if (!clean) return;

    // Check for == instead of ===
    const looseEqMatch = clean.match(/[^!=<>](\s*==\s*)[^=]/);
    if (looseEqMatch && looseEqMatch.index !== undefined) {
      problems.push({
        id: `js-eq-${lineNum}`,
        severity: 'warning',
        source: 'ESLint',
        codeRule: 'eqeqeq · require-strict-equality',
        message: "Expected '===' and instead saw '=='. Use type-safe strict equality comparison.",
        line: lineNum,
        column: looseEqMatch.index + 2,
        endColumn: looseEqMatch.index + 4,
        filename,
        suggestion: "Change '==' to '==='",
      });
    }

    // Check for console.log statements
    if (clean.includes('console.log(')) {
      const col = clean.indexOf('console.log(');
      problems.push({
        id: `js-console-${lineNum}`,
        severity: 'warning',
        source: 'ESLint',
        codeRule: 'no-console · unexpected-console',
        message: 'Unexpected console.log statement found in client source code.',
        line: lineNum,
        column: col + 1,
        endColumn: col + 12,
        filename,
        suggestion: 'Remove debugging console statement before production deployment.',
      });
    }

    // Missing parentheses in if/while/for
    if (/^\s*(if|while|for)\s+[^(]/.test(clean)) {
      const match = clean.match(/^\s*(if|while|for)/);
      const kw = match ? match[1] : 'control';
      problems.push({
        id: `js-missing-paren-${lineNum}`,
        severity: 'error',
        source: 'JavaScript Syntax',
        codeRule: 'ParsingError · missing-parentheses',
        message: `SyntaxError: Expected '(' after '${kw}' statement condition`,
        line: lineNum,
        column: clean.indexOf(kw) + kw.length + 1,
        endColumn: clean.indexOf(kw) + kw.length + 3,
        filename,
        suggestion: `Enclose the condition in parentheses: ${kw} (condition) { ... }`,
      });
    }
  });

  checkUnusedVariables(code, filename, problems, 'js');
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. C++ & Java Linter
// ─────────────────────────────────────────────────────────────────────────────
function lintCStyle(
  code: string,
  lines: string[],
  filename: string,
  problems: EditorProblem[],
  language: SupportedLanguage
) {
  lintDelimitersAndQuotes(code, lines, filename, problems, '//', 'cstyle');

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;
    const clean = lineText.replace(/\/\/.*$/, '').trim();
    if (!clean) return;

    // Check for missing semicolon on executable statements
    if (
      !clean.endsWith(';') &&
      !clean.endsWith('{') &&
      !clean.endsWith('}') &&
      !clean.endsWith(':') &&
      !clean.startsWith('#') &&
      !clean.startsWith('template') &&
      !clean.startsWith('public:') &&
      !clean.startsWith('private:') &&
      !clean.startsWith('protected:') &&
      !/^(if|else|for|while|do|switch|catch)\b/.test(clean)
    ) {
      // If it looks like a variable assignment, return, or function call
      if (/(=|\breturn\b|\bcout\b|\bSystem\.out\b|\bcin\b|\bint\b|\bfloat\b|\bdouble\b|\bstring\b|\bchar\b|\bauto\b)/.test(clean)) {
        problems.push({
          id: `cstyle-semi-${lineNum}`,
          severity: 'error',
          source: `${language.toUpperCase()} Compiler`,
          codeRule: 'E0006 · expected-semicolon',
          message: "SyntaxError: Expected ';' at end of statement",
          line: lineNum,
          column: lineText.length,
          endColumn: lineText.length + 1,
          filename,
          suggestion: "Add ';' to terminate the statement.",
        });
      }
    }
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Delimiters, Brackets, and String Literals Checker
// ─────────────────────────────────────────────────────────────────────────────
function lintDelimitersAndQuotes(
  code: string,
  lines: string[],
  filename: string,
  problems: EditorProblem[],
  commentChar: string,
  lang: string
) {
  interface StackItem {
    char: string;
    line: number;
    col: number;
  }

  const stack: StackItem[] = [];
  const matchingPairs: Record<string, string> = {
    ')': '(',
    ']': '[',
    '}': '{',
  };

  let inSingleQuote = false;
  let inDoubleQuote = false;
  let inBacktick = false;
  let inTripleSingle = false;
  let inTripleDouble = false;
  let quoteStartPos: { line: number; col: number; type: string } | null = null;

  for (let l = 0; l < lines.length; l++) {
    const lineText = lines[l];
    const lineNum = l + 1;

    for (let c = 0; c < lineText.length; c++) {
      const char = lineText[c];
      const prevChar = c > 0 ? lineText[c - 1] : '';
      const nextTwo = lineText.slice(c, c + 3);

      // Skip escaped characters inside strings
      if (prevChar === '\\') {
        continue;
      }

      // Check comments when outside strings
      if (!inSingleQuote && !inDoubleQuote && !inBacktick && !inTripleSingle && !inTripleDouble) {
        if (commentChar === '#' && char === '#') break;
        if (commentChar === '//' && char === '/' && lineText[c + 1] === '/') break;
      }

      // Handle Python Triple Quotes
      if (lang === 'python') {
        if (!inSingleQuote && !inDoubleQuote && !inTripleSingle && nextTwo === '"""') {
          inTripleDouble = !inTripleDouble;
          if (inTripleDouble) quoteStartPos = { line: lineNum, col: c + 1, type: '"""' };
          else quoteStartPos = null;
          c += 2;
          continue;
        }
        if (!inSingleQuote && !inDoubleQuote && !inTripleDouble && nextTwo === "'''") {
          inTripleSingle = !inTripleSingle;
          if (inTripleSingle) quoteStartPos = { line: lineNum, col: c + 1, type: "'''" };
          else quoteStartPos = null;
          c += 2;
          continue;
        }
      }

      // Inside triple quotes, ignore normal brackets
      if (inTripleSingle || inTripleDouble) {
        continue;
      }

      // Handle Single Quotes
      if (char === "'" && !inDoubleQuote && !inBacktick) {
        inSingleQuote = !inSingleQuote;
        if (inSingleQuote) quoteStartPos = { line: lineNum, col: c + 1, type: "'" };
        else quoteStartPos = null;
        continue;
      }

      // Handle Double Quotes
      if (char === '"' && !inSingleQuote && !inBacktick) {
        inDoubleQuote = !inDoubleQuote;
        if (inDoubleQuote) quoteStartPos = { line: lineNum, col: c + 1, type: '"' };
        else quoteStartPos = null;
        continue;
      }

      // Handle Backticks (JS/TS)
      if (char === '`' && !inSingleQuote && !inDoubleQuote) {
        inBacktick = !inBacktick;
        if (inBacktick) quoteStartPos = { line: lineNum, col: c + 1, type: '`' };
        else quoteStartPos = null;
        continue;
      }

      // If inside string literal, skip bracket matching
      if (inSingleQuote || inDoubleQuote || inBacktick) {
        continue;
      }

      // Open delimiters
      if (char === '(' || char === '[' || char === '{') {
        stack.push({ char, line: lineNum, col: c + 1 });
      }

      // Close delimiters
      else if (char === ')' || char === ']' || char === '}') {
        const expected = matchingPairs[char];
        if (stack.length === 0) {
          problems.push({
            id: `unmatched-close-${lineNum}-${c}`,
            severity: 'error',
            source: 'Syntax Parser',
            codeRule: 'E0007 · unmatched-delimiter',
            message: `SyntaxError: Unmatched closing '${char}' without corresponding opening '${expected}'`,
            line: lineNum,
            column: c + 1,
            endColumn: c + 2,
            filename,
            suggestion: `Remove the stray '${char}' or add an opening '${expected}' earlier.`,
          });
        } else {
          const top = stack.pop()!;
          if (top.char !== expected) {
            problems.push({
              id: `mismatched-close-${lineNum}-${c}`,
              severity: 'error',
              source: 'Syntax Parser',
              codeRule: 'E0008 · mismatched-delimiter',
              message: `SyntaxError: Closing '${char}' does not match opening '${top.char}' from line ${top.line}, col ${top.col}`,
              line: lineNum,
              column: c + 1,
              endColumn: c + 2,
              filename,
              suggestion: `Replace '${char}' with closing '${top.char === '(' ? ')' : top.char === '[' ? ']' : '}'}'`,
            });
          }
        }
      }
    }

    // In languages without multiline single/double quotes, unclosed quote at end of line is an error
    if ((inSingleQuote || inDoubleQuote) && quoteStartPos && quoteStartPos.line === lineNum) {
      problems.push({
        id: `unclosed-str-${lineNum}`,
        severity: 'error',
        source: 'Syntax Parser',
        codeRule: 'E0009 · EOL-string-literal',
        message: `SyntaxError: EOL while scanning string literal (${quoteStartPos.type})`,
        line: lineNum,
        column: quoteStartPos.col,
        endColumn: lineText.length + 1,
        filename,
        suggestion: `Close the string with matching ${quoteStartPos.type} before newline.`,
      });
      // Reset so next line doesn't stay broken
      inSingleQuote = false;
      inDoubleQuote = false;
      quoteStartPos = null;
    }
  }

  // Check remaining open delimiters at EOF
  while (stack.length > 0) {
    const unclosed = stack.pop()!;
    const expectedClose = unclosed.char === '(' ? ')' : unclosed.char === '[' ? ']' : '}';
    problems.push({
      id: `unclosed-open-${unclosed.line}-${unclosed.col}`,
      severity: 'error',
      source: 'Syntax Parser',
      codeRule: 'E0010 · unclosed-delimiter',
      message: `SyntaxError: Unclosed delimiter '${unclosed.char}' opened on line ${unclosed.line}, col ${unclosed.col}`,
      line: unclosed.line,
      column: unclosed.col,
      endColumn: unclosed.col + 1,
      filename,
      suggestion: `Add closing '${expectedClose}' at the end of the block.`,
    });
  }

  // Check unclosed multiline triple quotes or backticks at EOF
  if ((inTripleSingle || inTripleDouble || inBacktick) && quoteStartPos) {
    problems.push({
      id: `unclosed-multiline-str`,
      severity: 'error',
      source: 'Syntax Parser',
      codeRule: 'E0011 · EOF-multiline-string',
      message: `SyntaxError: EOF while scanning multiline string literal (${quoteStartPos.type})`,
      line: quoteStartPos.line,
      column: quoteStartPos.col,
      filename,
      suggestion: `Close the multiline string with '${quoteStartPos.type}'.`,
    });
  }
}

function lintGenericDelimiters(
  code: string,
  lines: string[],
  filename: string,
  problems: EditorProblem[]
) {
  lintDelimitersAndQuotes(code, lines, filename, problems, '//', 'generic');
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Unused Variables Linter
// ─────────────────────────────────────────────────────────────────────────────
function checkUnusedVariables(
  code: string,
  filename: string,
  problems: EditorProblem[],
  lang: 'python' | 'js'
) {
  const lines = code.split('\n');

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;
    let varMatch: RegExpMatchArray | null = null;

    if (lang === 'python') {
      // e.g. "my_var = ..."
      varMatch = lineText.match(/^\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*=[^=]/);
    } else {
      // e.g. "const my_var = ...", "let my_var = ..."
      varMatch = lineText.match(/^\s*(const|let|var)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=/);
      if (varMatch) {
        varMatch = [varMatch[0], varMatch[2]];
      }
    }

    if (varMatch) {
      const varName = varMatch[1];
      // Skip common dummy/ignored variables
      if (['i', 'j', 'k', '_', 'self', 'cls', 'arr', 'nums', 'target'].includes(varName) || varName.startsWith('_')) {
        return;
      }

      // Count occurrences of varName in the rest of the code
      const wordRegex = new RegExp(`\\b${varName}\\b`, 'g');
      const matches = code.match(wordRegex);
      if (matches && matches.length === 1) {
        // Appears only on the assignment line!
        const col = lineText.indexOf(varName);
        problems.push({
          id: `unused-var-${lineNum}-${varName}`,
          severity: 'warning',
          source: lang === 'python' ? 'Pylint' : 'ESLint',
          codeRule: lang === 'python' ? 'W0612 · unused-variable' : 'no-unused-vars',
          message: `Warning: Variable '${varName}' is assigned a value but never used anywhere in the algorithm.`,
          line: lineNum,
          column: col + 1,
          endColumn: col + varName.length + 1,
          filename,
          suggestion: `Remove unused variable '${varName}' or prefix with '_' to ignore.`,
        });
      }
    }
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. Performance Smells (Complexity Bottlenecks)
// ─────────────────────────────────────────────────────────────────────────────
function lintPerformanceSmells(
  code: string,
  lines: string[],
  filename: string,
  problems: EditorProblem[]
) {
  let nestedLoopCount = 0;
  let firstNestedLine = 0;

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;
    const trimmed = lineText.trim();
    if (trimmed.startsWith('#') || trimmed.startsWith('//')) return;

    if (/^\s*(for|while)\b/.test(lineText)) {
      nestedLoopCount++;
      if (nestedLoopCount === 2 && firstNestedLine === 0) {
        firstNestedLine = lineNum;
      }
    } else if (trimmed === '' || trimmed === '}' || (lineText.length > 0 && lineText[0] !== ' ' && lineText[0] !== '\t')) {
      nestedLoopCount = 0;
    }
  });

  if (firstNestedLine > 0) {
    problems.push({
      id: `perf-nested-loop-${firstNestedLine}`,
      severity: 'warning',
      source: 'BugBuster Analyzer',
      codeRule: 'PERF01 · O(N²) Quadratic Bottleneck',
      message: 'Performance Warning: Nested iteration detected. Algorithmic complexity degrades quadratically to O(N²).',
      line: firstNestedLine,
      column: 1,
      endColumn: 10,
      filename,
      suggestion: 'Replace inner loop with a Hash Table / Map lookup to reduce complexity to linear O(N).',
    });
  }
}
