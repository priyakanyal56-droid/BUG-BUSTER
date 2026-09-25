import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  FileCode, 
  Image as ImageIcon, 
  Check, 
  AlertCircle, 
  Sparkles, 
  Code2, 
  ArrowRight,
  FileText
} from 'lucide-react';
import { SupportedLanguage } from '../types/analyzer';

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFileUpload: (file: File) => void;
}

const SUPPORTED_FORMATS = [
  { ext: '.py', label: 'Python', color: 'from-amber-500/20 to-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  { ext: '.js / .ts', label: 'JavaScript / TypeScript', color: 'from-cyan-500/20 to-blue-500/20 text-cyan-400 border-cyan-500/30' },
  { ext: '.cpp / .c', label: 'C / C++', color: 'from-blue-500/20 to-indigo-500/20 text-blue-400 border-blue-500/30' },
  { ext: '.java', label: 'Java', color: 'from-orange-500/20 to-red-500/20 text-orange-400 border-orange-500/30' },
  { ext: '.png / .jpg', label: 'Image (OCR Scan)', color: 'from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30' },
];

const SAMPLE_FILES = [
  {
    name: 'merge_sort.py',
    lang: 'python',
    desc: 'O(N log N) recursive sorting routine',
    code: `def merge_sort(arr):\n    if len(arr) <= 1:\n        return arr\n    mid = len(arr) // 2\n    left = merge_sort(arr[:mid])\n    right = merge_sort(arr[mid:])\n    return merge(left, right)\n\ndef merge(left, right):\n    result = []\n    i = j = 0\n    while i < len(left) and j < len(right):\n        if left[i] < right[j]:\n            result.append(left[i])\n            i += 1\n        else:\n            result.append(right[j])\n            j += 1\n    result.extend(left[i:])\n    result.extend(right[j:])\n    return result\n`
  },
  {
    name: 'matrix_multiplication.cpp',
    lang: 'cpp',
    desc: 'O(N³) cubic matrix multiplication algorithm',
    code: `#include <vector>\n#include <iostream>\n\nusing namespace std;\n\nvector<vector<int>> multiply(const vector<vector<int>>& A, const vector<vector<int>>& B, int n) {\n    vector<vector<int>> C(n, vector<int>(n, 0));\n    for (int i = 0; i < n; ++i) {\n        for (int j = 0; j < n; ++j) {\n            for (int k = 0; k < n; ++k) {\n                C[i][j] += A[i][k] * B[k][j];\n            }\n        }\n    }\n    return C;\n}\n`
  },
  {
    name: 'lru_cache.js',
    lang: 'javascript',
    desc: 'O(1) Hash Map + Doubly Linked List cache',
    code: `class LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.map = new Map();\n  }\n\n  get(key) {\n    if (!this.map.has(key)) return -1;\n    const val = this.map.get(key);\n    this.map.delete(key);\n    this.map.set(key, val);\n    return val;\n  }\n\n  put(key, value) {\n    if (this.map.has(key)) {\n      this.map.delete(key);\n    } else if (this.map.size >= this.capacity) {\n      const oldest = this.map.keys().next().value;\n      this.map.delete(oldest);\n    }\n    this.map.set(key, value);\n  }\n}\n`
  }
];

export const FileUploadModal: React.FC<FileUploadModalProps> = ({
  isOpen,
  onClose,
  onFileUpload,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    setSelectedFile(file);
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onFileUpload(file);
      onClose();
    }, 600);
  };

  const loadSample = (sample: typeof SAMPLE_FILES[0]) => {
    const blob = new Blob([sample.code], { type: 'text/plain;charset=utf-8' });
    const file = new File([blob], sample.name, { type: 'text/plain' });
    processFile(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-xl rounded-2xl bg-[#13131F] border border-white/10 p-6 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hidden Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileInputChange}
          accept=".py,.js,.ts,.cpp,.c,.java,.txt,image/*"
          className="hidden"
        />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/40 text-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.3)]">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <span>Upload Source Code or Image</span>
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Drag & drop files or screenshots for instant algorithmic profiling
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Supported Formats Banner */}
        <div className="pt-4 pb-3">
          <div className="text-[11px] font-mono text-slate-400 mb-2 uppercase tracking-wider">
            Supported Formats & Auto-Detection:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SUPPORTED_FORMATS.map((fmt, i) => (
              <span
                key={i}
                className={`px-2 py-0.5 rounded-md border text-[11px] font-mono bg-gradient-to-r ${fmt.color}`}
              >
                {fmt.ext}
              </span>
            ))}
          </div>
        </div>

        {/* Drag & Drop Zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-3 my-2 ${
            isDragging
              ? 'border-cyan-400 bg-cyan-500/10 shadow-[0_0_25px_rgba(6,182,212,0.3)]'
              : 'border-white/15 bg-slate-950/60 hover:border-cyan-500/40 hover:bg-slate-900/60'
          }`}
        >
          {isProcessing ? (
            <div className="flex flex-col items-center gap-2 py-4">
              <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-mono text-cyan-300">
                Parsing file & synthesizing AST...
              </span>
            </div>
          ) : (
            <>
              <div className="w-12 h-12 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Drop code file or image screenshot here
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  or <span className="text-cyan-400 underline font-medium">browse local files</span> from your computer
                </p>
              </div>
              <span className="text-[10px] font-mono text-slate-500">
                Maximum file size: 10MB • Auto-detects Python, JS/TS, C++, Java & OCR images
              </span>
            </>
          )}
        </div>

        {/* Quick Sample Files to Test */}
        <div className="pt-3 border-t border-white/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
              Or load sample algorithm:
            </span>
            <span className="text-[10px] text-cyan-400/80 font-mono">1-click test</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {SAMPLE_FILES.map((sample, i) => (
              <button
                key={i}
                onClick={() => loadSample(sample)}
                className="p-2.5 rounded-lg bg-slate-900/70 border border-white/10 hover:border-cyan-500/40 hover:bg-slate-800 text-left transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-white group-hover:text-cyan-300">
                    {sample.name}
                  </span>
                  <Code2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-400" />
                </div>
                <p className="text-[10px] text-slate-400 mt-1 truncate">
                  {sample.desc}
                </p>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
