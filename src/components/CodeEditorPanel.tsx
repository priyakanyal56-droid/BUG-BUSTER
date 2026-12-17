import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { SupportedLanguage } from '../types/analyzer';
import { EditorProblem } from '../types/problems';
import { lintCode } from '../services/linterService';
import { ProblemsPanel } from './ProblemsPanel';
import { 
  Play, 
  Save, 
  FileCode, 
  Check, 
  Copy, 
  ChevronDown,
  Maximize2,
  Minimize2,
  XCircle,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Zap
} from 'lucide-react';

interface CodeEditorPanelProps {
  code: string;
  setCode: (code: string) => void;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  filename: string;
  setFilename: (name: string) => void;
  onAnalyze: () => void;
  onSave: () => void;
  isAnalyzing: boolean;
  onCursorChange?: (pos: { line: number; col: number }) => void;
  isEnlarged?: boolean;
  onToggleEnlarge?: () => void;
  onProblemsChange?: (problems: EditorProblem[]) => void;
  isProblemsOpen?: boolean;
  onToggleProblemsOpen?: () => void;
}

const LANGUAGES: { id: SupportedLanguage; label: string; ext: string }[] = [
  { id: 'python', label: 'Python 3.12', ext: '.py' },
  { id: 'javascript', label: 'JavaScript (ES2024)', ext: '.js' },
  { id: 'typescript', label: 'TypeScript', ext: '.ts' },
  { id: 'cpp', label: 'C++ 20', ext: '.cpp' },
  { id: 'java', label: 'Java 21', ext: '.java' },
];

export const CodeEditorPanel: React.FC<CodeEditorPanelProps> = ({
  code,
  setCode,
  language,
  setLanguage,
  filename,
  setFilename,
  onAnalyze,
  onSave,
  isAnalyzing,
  onCursorChange,
  isEnlarged,
  onToggleEnlarge,
  onProblemsChange,
  isProblemsOpen: controlledIsOpen,
  onToggleProblemsOpen,
}) => {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [cursor, setCursor] = useState({ line: 1, col: 1 });
  
  // Real-time Problems / Linter State
  const [problems, setProblems] = useState<EditorProblem[]>([]);
  const [localIsOpen, setLocalIsOpen] = useState(false);
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);

  const isProblemsOpen = controlledIsOpen !== undefined ? controlledIsOpen : localIsOpen;
  const toggleProblems = onToggleProblemsOpen || (() => setLocalIsOpen(!localIsOpen));

  // Editor and Monaco instance references
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const decorationsRef = useRef<string[]>([]);

  // Count errors and warnings
  const errorCount = problems.filter((p) => p.severity === 'error').length;
  const warningCount = problems.filter((p) => p.severity === 'warning').length;

  // Real-time linting & Monaco marker synchronization
  useEffect(() => {
    const timer = setTimeout(() => {
      const detectedProblems = lintCode(code, language, filename);
      setProblems(detectedProblems);
      if (onProblemsChange) onProblemsChange(detectedProblems);

      // Synchronize with Monaco Editor Model Markers (Squiggly Underlines & Hover Tooltips)
      if (editorRef.current && monacoRef.current) {
        const editor = editorRef.current;
        const monaco = monacoRef.current;
        const model = editor.getModel();

        if (model) {
          const markers = detectedProblems.map((prob) => ({
            severity:
              prob.severity === 'error'
                ? monaco.MarkerSeverity.Error
                : monaco.MarkerSeverity.Warning,
            startLineNumber: prob.line,
            startColumn: prob.column,
            endLineNumber: prob.endLine || prob.line,
            endColumn: prob.endColumn || Math.max(prob.column + 4, 25),
            message: prob.suggestion 
              ? `${prob.message}\n💡 Suggestion: ${prob.suggestion}` 
              : prob.message,
            source: prob.source,
            code: prob.codeRule,
          }));

          monaco.editor.setModelMarkers(model, 'bugbuster-linter', markers);
        }
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [code, language, filename]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleSaveClick = () => {
    onSave();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleEditorMount = (editor: any, monaco: any) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Track cursor changes
    editor.onDidChangeCursorPosition((e: any) => {
      const pos = { line: e.position.lineNumber, col: e.position.column };
      setCursor(pos);
      if (onCursorChange) onCursorChange(pos);
    });

    // Run initial linting
    const initialProblems = lintCode(code, language, filename);
    setProblems(initialProblems);

    const model = editor.getModel();
    if (model) {
      const markers = initialProblems.map((prob) => ({
        severity:
          prob.severity === 'error'
            ? monaco.MarkerSeverity.Error
            : monaco.MarkerSeverity.Warning,
        startLineNumber: prob.line,
        startColumn: prob.column,
        endLineNumber: prob.endLine || prob.line,
        endColumn: prob.endColumn || Math.max(prob.column + 4, 25),
        message: prob.suggestion 
          ? `${prob.message}\n💡 Suggestion: ${prob.suggestion}` 
          : prob.message,
        source: prob.source,
        code: prob.codeRule,
      }));

      monaco.editor.setModelMarkers(model, 'bugbuster-linter', markers);
    }
  };

  const handleLanguageChange = (newLang: SupportedLanguage) => {
    setLanguage(newLang);
    const selected = LANGUAGES.find((l) => l.id === newLang);
    if (selected) {
      const base = filename.replace(/\.[^/.]+$/, '');
      setFilename(`${base}${selected.ext}`);
    }
  };

  // Interactive Jump-to-Line in Monaco Editor
  const handleSelectProblem = (problem: EditorProblem) => {
    setSelectedProblemId(problem.id);
    if (!editorRef.current || !monacoRef.current) return;
    const editor = editorRef.current;
    const monaco = monacoRef.current;

    // 1. Position cursor at exact line and column
    editor.setPosition({ lineNumber: problem.line, column: problem.column });

    // 2. Center the line in the viewport
    editor.revealLineInCenter(problem.line);

    // 3. Highlight selection
    editor.setSelection({
      startLineNumber: problem.line,
      startColumn: problem.column,
      endLineNumber: problem.endLine || problem.line,
      endColumn: problem.endColumn || Math.max(problem.column + 6, 20),
    });

    // 4. Focus editor
    editor.focus();

    // 5. Flash prominent whole-line background decoration
    const isError = problem.severity === 'error';
    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, [
      {
        range: new monaco.Range(problem.line, 1, problem.line, 1),
        options: {
          isWholeLine: true,
          className: isError ? 'line-highlight-error' : 'line-highlight-warning',
        },
      },
    ]);

    // Clear highlight decoration after 2.5 seconds
    setTimeout(() => {
      if (editorRef.current) {
        decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, []);
      }
    }, 2500);
  };

  return (
    <div className="flex flex-col h-full min-h-0 w-full rounded-2xl bg-[#13131F]/90 border border-white/10 backdrop-blur-md shadow-2xl overflow-hidden">
      
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 🟢 HEADER BAR: Filename, [Run], [Save], Maximize/Minimize     */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="h-12 shrink-0 px-4 border-b border-white/10 bg-slate-950/70 flex items-center justify-between select-none">
        {/* Filename with editable or clickable field */}
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 text-cyan-400" />
          <input
            type="text"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            className="bg-transparent text-xs font-mono text-white font-bold focus:outline-none focus:bg-white/5 px-1 py-0.5 rounded border border-transparent focus:border-white/10"
            title="Rename file"
          />
        </div>

        {/* Action Buttons: [Run] and [Save] */}
        <div className="flex items-center gap-2">
          {/* Save Button */}
          <button
            onClick={handleSaveClick}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 text-xs font-mono transition-colors cursor-pointer"
            title="Save snippet to history"
          >
            {saved ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>

          {/* Glowing [Run] Button */}
          <button
            onClick={onAnalyze}
            disabled={isAnalyzing}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold font-mono tracking-wide transition-all duration-200 cursor-pointer ${
              isAnalyzing
                ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40 animate-pulse'
                : 'bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.5)] border border-cyan-400/40 active:scale-95'
            }`}
          >
            {isAnalyzing ? (
              <>
                <div className="w-3 h-3 border-2 border-cyan-300 border-t-transparent rounded-full animate-spin" />
                <span>Running...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run</span>
              </>
            )}
          </button>

          {/* Enlarge / Fullscreen (Maximize / Minimize) Button */}
          {onToggleEnlarge && (
            <button
              onClick={onToggleEnlarge}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-cyan-300 border border-white/10 transition-colors cursor-pointer"
              title={isEnlarged ? "Restore View" : "Maximize / Fullscreen"}
            >
              {isEnlarged ? <Minimize2 className="w-3.5 h-3.5 text-cyan-400" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 🔵 EDITOR BODY: Monaco Editor (VS Code Dark+)                */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-[#0A0A16]">
        <Editor
          height="100%"
          width="100%"
          language={language === 'cpp' ? 'cpp' : language}
          value={code}
          onChange={(val) => setCode(val || '')}
          theme="vs-dark"
          onMount={handleEditorMount}
          loading={
            <div className="flex flex-col items-center justify-center h-full gap-2 text-slate-500 font-mono text-xs">
              <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
              <span>Loading Monaco VS Code Engine...</span>
            </div>
          }
          options={{
            scrollBeyondLastLine: false,
            automaticLayout: true,
            scrollbar: {
              vertical: 'visible',
              horizontal: 'visible',
              verticalScrollbarSize: 10,
              horizontalScrollbarSize: 10,
              useShadows: true,
            },
            minimap: { enabled: true },
            fontSize: 13.5,
            fontFamily: "'JetBrains Mono', monospace",
            fontLigatures: true,
            lineNumbers: 'on',
            lineNumbersMinChars: 3,
            glyphMargin: true,
            folding: true,
            wordWrap: 'on',
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            renderLineHighlight: 'all',
            smoothScrolling: true,
            padding: {
              top: 12,
              bottom: 12,
            },
          }}
        />

        {/* Ambient Corner Glow */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 🔴 PROBLEMS / ERROR LIST PANEL (VS Code Style)                */}
      {/* ───────────────────────────────────────────────────────────── */}
      <ProblemsPanel
        problems={problems}
        isOpen={isProblemsOpen}
        onToggleOpen={toggleProblems}
        onSelectProblem={handleSelectProblem}
        selectedProblemId={selectedProblemId}
        filename={filename}
      />

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 🟣 FOOTER BAR: Cursor Indicator, Problems Tab & Language       */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="h-9 shrink-0 px-4 border-t border-white/10 bg-slate-950/90 flex items-center justify-between text-xs font-mono text-slate-400 select-none">
        
        {/* Left Side: Cursor Position + Problems Quick Toggler */}
        <div className="flex items-center gap-3">
          <span className="text-slate-300">
            Line {cursor.line}, Col {cursor.col}
          </span>
          
          <span className="text-slate-600">·</span>

          {/* Quick Clickable Problems Status Indicator */}
          <button
            onClick={toggleProblems}
            className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer group"
            title="Toggle Problems / Error Panel"
          >
            {errorCount === 0 && warningCount === 0 ? (
              <span className="flex items-center gap-1 text-emerald-400 text-[11px]">
                <CheckCircle2 className="w-3 h-3" />
                <span>0 Problems</span>
              </span>
            ) : (
              <span className="flex items-center gap-2 text-[11px]">
                {errorCount > 0 && (
                  <span className="flex items-center gap-1 text-red-400 font-bold group-hover:underline">
                    <XCircle className="w-3 h-3" />
                    <span>{errorCount}</span>
                  </span>
                )}
                {warningCount > 0 && (
                  <span className="flex items-center gap-1 text-amber-400 font-bold group-hover:underline">
                    <AlertTriangle className="w-3 h-3" />
                    <span>{warningCount}</span>
                  </span>
                )}
              </span>
            )}
          </button>

          <span className="text-slate-600">·</span>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 hover:text-cyan-300 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span className="text-[11px]">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {/* Right Side: Language Selector Dropdown */}
        <div className="relative flex items-center">
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value as SupportedLanguage)}
            className="appearance-none bg-slate-900 border border-white/10 rounded px-2.5 py-0.5 text-[11px] font-mono text-cyan-300 focus:outline-none focus:border-cyan-500/50 pr-6 cursor-pointer"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id} className="bg-slate-900 text-white">
                {lang.label}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3 h-3 text-slate-400 absolute right-1.5 pointer-events-none" />
        </div>

      </div>

    </div>
  );
};
