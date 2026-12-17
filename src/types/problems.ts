export type ProblemSeverity = 'error' | 'warning' | 'info';

export interface EditorProblem {
  id: string;
  severity: ProblemSeverity;
  message: string;
  source: string;        // e.g. "Python Syntax", "ESLint", "Pylint", "Monaco", "BugBuster Linter"
  codeRule?: string;     // e.g. "E0001", "W0612", "SYNTAX_ERR", "no-unused-vars"
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  filename: string;
  snippet?: string;
  suggestion?: string;
}
