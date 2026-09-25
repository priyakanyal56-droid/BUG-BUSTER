import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { SupportedLanguage } from '../types/analyzer';
import { 
  Play, 
  Save, 
  FileCode, 
  Check, 
  Copy, 
  RotateCcw, 
  ChevronDown,
  Sparkles,
  Terminal,
  Maximize2,
  Minimize2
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
}) => {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [cursor, setCursor] = useState({ line: 1, col: 1 });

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

  const handleEditorMount = (editor: any) => {
    editor.onDidChangeCursorPosition((e: any) => {
      const pos = { line: e.position.lineNumber, col: e.position.column };
      setCursor(pos);
      if (onCursorChange) onCursorChange(pos);
    });
  };

  const handleLanguageChange = (newLang: SupportedLanguage) => {
    setLanguage(newLang);
    const selected = LANGUAGES.find((l) => l.id === newLang);
    if (selected) {
      const base = filename.replace(/\.[^/.]+$/, '');
      setFilename(`${base}${selected.ext}`);
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0 w-full rounded-2xl bg-[#13131F]/90 border border-white/10 backdrop-blur-md shadow-2xl overflow-hidden">
      
      {/* 🟢 HEADER BAR: Filename, [Run], [Save] */}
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

      {/* 🔵 EDITOR BODY: Monaco Editor (VS Code Dark+) */}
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
            glyphMargin: false,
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

      {/* 🟣 FOOTER BAR: Cursor Indicator & Language Selector */}
      <div className="h-9 shrink-0 px-4 border-t border-white/10 bg-slate-950/80 flex items-center justify-between text-xs font-mono text-slate-400 select-none">
        
        {/* Cursor position indicator */}
        <div className="flex items-center gap-3">
          <span className="text-slate-300">
            Line {cursor.line}, Col {cursor.col}
          </span>
          <span className="text-slate-600">·</span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 hover:text-cyan-300 transition-colors"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span className="text-[11px]">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {/* Language selector dropdown */}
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
