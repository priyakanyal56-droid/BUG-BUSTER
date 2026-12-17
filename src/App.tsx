import React, { useState, useEffect } from 'react';
import { SupportedLanguage, CodePreset, AnalysisResult, HistoryItem } from './types/analyzer';
import { PRESETS } from './data/presets';
import { fetchAnalysis, getHistory, saveToHistory, deleteHistoryItem } from './services/apiClient';
import { AppUser, getSavedUser, signOutUser } from './services/firebaseAuth';
import { ParticleNetwork } from './components/ParticleNetwork';
import { LandingPage } from './components/LandingPage';
import { WorkspaceNavbar } from './components/WorkspaceNavbar';
import { LeftSidebar } from './components/LeftSidebar';
import { CodeEditorPanel } from './components/CodeEditorPanel';
import { MetricsCards } from './components/MetricsCards';
import { PerformanceChart } from './components/PerformanceChart';
import { OptimizationCard } from './components/OptimizationCard';
import { StatusBar } from './components/StatusBar';
import { HistoryDrawer } from './components/HistoryDrawer';
import { FileUploadModal } from './components/FileUploadModal';
import { CameraScannerModal } from './components/CameraScannerModal';
import { PresetsModal } from './components/PresetsModal';
import { AuthModal } from './components/AuthModal';
import { DocsModal } from './components/DocsModal';
import { ChatbotDrawer } from './components/ChatbotDrawer';
import { EditorProblem } from './types/problems';
import { Minimize2 } from 'lucide-react';

export default function App() {
  // Page Routing State: 'landing' vs 'analyzer'
  const [currentPage, setCurrentPage] = useState<'landing' | 'analyzer'>('landing');

  // Active Code & Workspace State
  const defaultPreset = PRESETS[0]; // bubble_sort in main.py
  const [code, setCode] = useState<string>(defaultPreset.code);
  const [filename, setFilename] = useState<string>(defaultPreset.filename);
  const [language, setLanguage] = useState<SupportedLanguage>(defaultPreset.language);
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });

  // Engine & Results State
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [benchmarkTicker, setBenchmarkTicker] = useState<string>(
    'STATUS: n=10 (0.001s) | n=100 (0.05s) | n=1000 (0.62s)'
  );

  // History State
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  // File Upload Modal State
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);

  // Presets Modal State
  const [isPresetsOpen, setIsPresetsOpen] = useState<boolean>(false);

  // Enlarge / Fullscreen Modal State
  const [enlargedPanel, setEnlargedPanel] = useState<'editor' | 'metrics' | 'chart' | 'suggestions' | null>(null);

  // AI Assistant Chatbot State
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);

  // Real-time Linter Problems State
  const [problems, setProblems] = useState<EditorProblem[]>([]);
  const [isProblemsOpen, setIsProblemsOpen] = useState<boolean>(false);

  // Auth State
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);

  // Modals
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [isDocsOpen, setIsDocsOpen] = useState<boolean>(false);

  // Load initial user and history on mount
  useEffect(() => {
    const savedUser = getSavedUser();
    if (savedUser) setCurrentUser(savedUser);

    const loadedHistory = getHistory();
    setHistory(loadedHistory);

    // Initial analysis computation for bubble_sort
    performAnalysis(defaultPreset.code, defaultPreset.language, defaultPreset.filename);
  }, []);

  const performAnalysis = async (codeToRun: string, langToRun: SupportedLanguage, fileToRun: string) => {
    setIsAnalyzing(true);
    try {
      let token: string | null = null;
      if (currentUser) {
        try {
          token = await currentUser.getIdToken();
        } catch {
          // Token error fallback
        }
      }

      const result = await fetchAnalysis(codeToRun, langToRun, fileToRun, token);
      setAnalysisResult(result);
      if (result.benchmarkTicker) {
        setBenchmarkTicker(result.benchmarkTicker);
      }
      setHistory(getHistory());
    } catch (err) {
      console.error('Analysis failed:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRunAnalysis = () => {
    performAnalysis(code, language, filename);
  };

  const handleSelectPreset = (preset: CodePreset) => {
    setCode(preset.code);
    setLanguage(preset.language);
    setFilename(preset.filename);
    performAnalysis(preset.code, preset.language, preset.filename);
  };

  const handleSelectHistoryItem = (item: HistoryItem) => {
    setCode(item.code);
    setLanguage(item.language);
    setFilename(item.filename);
    performAnalysis(item.code, item.language, item.filename);
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updated = deleteHistoryItem(id);
    setHistory(updated);
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    const name = file.name;
    const ext = name.split('.').pop()?.toLowerCase();

    // Map extension to language
    let detectedLang: SupportedLanguage = 'python';
    if (ext === 'js') detectedLang = 'javascript';
    else if (ext === 'ts') detectedLang = 'typescript';
    else if (ext === 'cpp' || ext === 'cc' || ext === 'c') detectedLang = 'cpp';
    else if (ext === 'java') detectedLang = 'java';

    if (file.type.startsWith('image/')) {
      // Photo OCR Simulation
      reader.onload = () => {
        const sampleOcrCode = `# OCR Scanned from photo: ${name}\ndef quick_sort(arr):\n    if len(arr) <= 1:\n        return arr\n    pivot = arr[len(arr) // 2]\n    left = [x for x in arr if x < pivot]\n    middle = [x for x in arr if x == pivot]\n    right = [x for x in arr if x > pivot]\n    return quick_sort(left) + middle + quick_sort(right)\n\nprint(quick_sort([3,6,8,10,1,2,1]))`;
        setCode(sampleOcrCode);
        setLanguage('python');
        setFilename(`scanned_${name.replace(/\.[^/.]+$/, '')}.py`);
        performAnalysis(sampleOcrCode, 'python', `scanned_${name.replace(/\.[^/.]+$/, '')}.py`);
      };
      reader.readAsDataURL(file);
    } else {
      // Text / Source code file
      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (text) {
          setCode(text);
          setLanguage(detectedLang);
          setFilename(name);
          performAnalysis(text, detectedLang, name);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleCodeExtractedFromCamera = (extractedCode: string, lang: string) => {
    setCode(extractedCode);
    const supported = (['python', 'javascript', 'cpp', 'java', 'typescript'].includes(lang)
      ? lang
      : 'python') as SupportedLanguage;
    setLanguage(supported);
    const newName = `camera_scan_${Date.now()}.${supported === 'python' ? 'py' : 'js'}`;
    setFilename(newName);
    performAnalysis(extractedCode, supported, newName);
  };

  const handleSaveFile = () => {
    saveToHistory({
      id: `saved_${Date.now()}`,
      title: `${filename} (Manual Save)`,
      filename,
      language,
      code,
      timestamp: 'Just now',
      timeComplexity: analysisResult?.timeComplexity.worstCase || 'O(N)',
      spaceComplexity: analysisResult?.spaceComplexity.complexity || 'O(1)',
      efficiencyScore: analysisResult?.efficiency.score || 75,
    });
    setHistory(getHistory());
  };

  const handleExportCode = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleNewFile = () => {
    const starter = `# New File - BugBuster Workspace\ndef solve(arr):\n    # Write your algorithm here\n    pass\n`;
    setCode(starter);
    setFilename('untitled.py');
    setLanguage('python');
  };

  const handleSignOut = async () => {
    await signOutUser();
    setCurrentUser(null);
  };

  return (
    <div className="relative min-h-screen bg-[#0A0A1A] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/20 selection:text-cyan-200 overflow-x-hidden">
      
      {/* 🌐 Background Particle Network running behind all screens */}
      <ParticleNetwork />

      {/* ───────────────────────────────────────────────────────────── */}
      {/* PAGE 1: LANDING PAGE TEMPLATE                                 */}
      {/* ───────────────────────────────────────────────────────────── */}
      {currentPage === 'landing' ? (
        <LandingPage
          onNavigateToAnalyzer={() => setCurrentPage('analyzer')}
          onOpenDocs={() => setIsDocsOpen(true)}
          onOpenAuth={() => setIsAuthOpen(true)}
          currentUser={currentUser}
          onSignOut={handleSignOut}
        />
      ) : (
        /* ───────────────────────────────────────────────────────────── */
        /* PAGE 2: CODE ANALYZER INTERFACE (Three-Zone High-End SaaS)   */
        /* ───────────────────────────────────────────────────────────── */
        <div className="relative z-10 flex flex-col h-screen w-screen overflow-hidden">
          
          {/* 🟢 ZONE 1: TOP NAVBAR (Height: 56px, Fixed Top) */}
          <WorkspaceNavbar
            onOpenHistory={() => setIsHistoryOpen(true)}
            onOpenCamera={() => setIsCameraOpen(true)}
            onFileUpload={handleFileUpload}
            onOpenAuth={() => setIsAuthOpen(true)}
            onOpenDocs={() => setIsDocsOpen(true)}
            onOpenChat={() => setIsChatOpen(true)}
            onNavigateHome={() => setCurrentPage('landing')}
            currentUser={currentUser}
            onSignOut={handleSignOut}
            onNewFile={handleNewFile}
            onSaveFile={handleSaveFile}
            onExportCode={handleExportCode}
            onSelectPreset={handleSelectPreset}
            filename={filename}
            code={code}
          />

          {/* 🔵 ZONE 2: MIDDLE AREA WITH LEFT SIDEBAR + WORKSPACE */}
          <div className="fixed top-14 bottom-8 left-0 right-0 flex overflow-hidden">
            
            {/* 🗂️ Stylish Left Utility Sidebar (History, Upload, Camera, AI, Presets, Docs) */}
            <LeftSidebar
              onOpenHistory={() => setIsHistoryOpen(true)}
              onOpenUpload={() => setIsUploadOpen(true)}
              onOpenCamera={() => setIsCameraOpen(true)}
              onOpenChat={() => setIsChatOpen(true)}
              onOpenDocs={() => setIsDocsOpen(true)}
              onOpenPresets={() => setIsPresetsOpen(true)}
              historyCount={history.length}
              isEngineBusy={isAnalyzing}
            />

            {/* Split Workspace Area (Code Editor + Results) */}
            <main className="flex-1 min-w-0 h-full p-2 sm:p-3 flex flex-col lg:flex-row gap-3 overflow-hidden">
              
              {/* Left Panel — Monaco Code Editor (60% Width, 100% Fixed Height, Full Scrolling) */}
              <section className="lg:w-[58%] xl:w-[60%] h-full min-h-0 flex flex-col overflow-hidden" aria-label="Code Editor">
                <CodeEditorPanel
                  code={code}
                  setCode={setCode}
                  language={language}
                  setLanguage={setLanguage}
                  filename={filename}
                  setFilename={setFilename}
                  onAnalyze={handleRunAnalysis}
                  onSave={handleSaveFile}
                  isAnalyzing={isAnalyzing}
                  onCursorChange={setCursorPos}
                  isEnlarged={enlargedPanel === 'editor'}
                  onToggleEnlarge={() => setEnlargedPanel(enlargedPanel === 'editor' ? null : 'editor')}
                  onProblemsChange={setProblems}
                  isProblemsOpen={isProblemsOpen}
                  onToggleProblemsOpen={() => setIsProblemsOpen(!isProblemsOpen)}
                />
              </section>

              {/* Right Panel — Analysis Metrics, Multi-Line Scaling Chart, Optimization Card */}
              <section className="lg:w-[42%] xl:w-[40%] h-full min-h-0 flex flex-col gap-3 overflow-y-auto pr-1 scrollbar-thin" aria-label="Analysis Results">
                
                {/* Top Section: Side-by-Side Complexity & Impact Cards */}
                <MetricsCards
                  result={analysisResult}
                  isAnalyzing={isAnalyzing}
                  isEnlarged={enlargedPanel === 'metrics'}
                  onToggleEnlarge={() => setEnlargedPanel(enlargedPanel === 'metrics' ? null : 'metrics')}
                />

                {/* Middle Section: Multi-Line Glowing Performance Scaling Graph */}
                <PerformanceChart
                  data={analysisResult?.chartData || []}
                  worstCaseComplexity={analysisResult?.timeComplexity.worstCase || 'O(n²)'}
                  isAnalyzing={isAnalyzing}
                  isEnlarged={enlargedPanel === 'chart'}
                  onToggleEnlarge={() => setEnlargedPanel(enlargedPanel === 'chart' ? null : 'chart')}
                />

                {/* Bottom Section: AI Optimization Suggestions Card & One-Click Apply */}
                <OptimizationCard
                  suggestion={analysisResult?.suggestions[0] || null}
                  onApplyOptimization={(snippet) => {
                    setCode(snippet);
                    performAnalysis(snippet, language, filename);
                  }}
                  isAnalyzing={isAnalyzing}
                  isEnlarged={enlargedPanel === 'suggestions'}
                  onToggleEnlarge={() => setEnlargedPanel(enlargedPanel === 'suggestions' ? null : 'suggestions')}
                />

              </section>

            </main>

          </div>

          {/* 🟣 ZONE 3: STATUS BAR (Height: 32px, Fixed Bottom) */}
          <StatusBar
            benchmarkTicker={benchmarkTicker}
            language={language}
            isAnalyzing={isAnalyzing}
            cursorPos={cursorPos}
            errorCount={problems.filter(p => p.severity === 'error').length}
            warningCount={problems.filter(p => p.severity === 'warning').length}
            onToggleProblems={() => setIsProblemsOpen(!isProblemsOpen)}
          />

        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 🔍 FULLSCREEN ENLARGE / MAXIMIZE GLASSMORPHISM MODAL          */}
      {/* ───────────────────────────────────────────────────────────── */}
      {enlargedPanel && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-2xl animate-in fade-in duration-200"
          onClick={() => setEnlargedPanel(null)}
        >
          <div 
            className="relative w-full h-full max-w-7xl max-h-[92vh] rounded-3xl bg-[#0B0F19]/95 border border-cyan-500/40 p-4 sm:p-6 shadow-[0_0_50px_rgba(6,182,212,0.25)] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                <span className="text-sm font-bold font-mono text-white tracking-wide uppercase">
                  {enlargedPanel === 'editor' && `Source Code Editor — ${filename}`}
                  {enlargedPanel === 'metrics' && 'Time & Space Complexity Diagnostics'}
                  {enlargedPanel === 'chart' && 'Execution Scaling Multi-Line Graph'}
                  {enlargedPanel === 'suggestions' && 'AI Algorithmic Optimization & Diff View'}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                  FULLSCREEN MODAL
                </span>
              </div>
              <button
                onClick={() => setEnlargedPanel(null)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 text-xs font-mono transition-colors cursor-pointer"
                title="Restore split view"
              >
                <Minimize2 className="w-4 h-4 text-cyan-400" />
                <span>Restore Split View</span>
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 min-h-0 w-full overflow-hidden flex flex-col">
              {enlargedPanel === 'editor' && (
                <CodeEditorPanel
                  code={code}
                  setCode={setCode}
                  language={language}
                  setLanguage={setLanguage}
                  filename={filename}
                  setFilename={setFilename}
                  onAnalyze={handleRunAnalysis}
                  onSave={handleSaveFile}
                  isAnalyzing={isAnalyzing}
                  onCursorChange={setCursorPos}
                  isEnlarged={true}
                  onToggleEnlarge={() => setEnlargedPanel(null)}
                  onProblemsChange={setProblems}
                  isProblemsOpen={isProblemsOpen}
                  onToggleProblemsOpen={() => setIsProblemsOpen(!isProblemsOpen)}
                />
              )}

              {enlargedPanel === 'metrics' && (
                <div className="h-full overflow-y-auto pr-1">
                  <MetricsCards
                    result={analysisResult}
                    isAnalyzing={isAnalyzing}
                    isEnlarged={true}
                    onToggleEnlarge={() => setEnlargedPanel(null)}
                  />
                </div>
              )}

              {enlargedPanel === 'chart' && (
                <div className="h-full overflow-y-auto pr-1 flex flex-col justify-center">
                  <PerformanceChart
                    data={analysisResult?.chartData || []}
                    worstCaseComplexity={analysisResult?.timeComplexity.worstCase || 'O(n²)'}
                    isAnalyzing={isAnalyzing}
                    isEnlarged={true}
                    onToggleEnlarge={() => setEnlargedPanel(null)}
                  />
                </div>
              )}

              {enlargedPanel === 'suggestions' && (
                <div className="h-full overflow-y-auto pr-1">
                  <OptimizationCard
                    suggestion={analysisResult?.suggestions[0] || null}
                    onApplyOptimization={(snippet) => {
                      setCode(snippet);
                      performAnalysis(snippet, language, filename);
                    }}
                    isAnalyzing={isAnalyzing}
                    isEnlarged={true}
                    onToggleEnlarge={() => setEnlargedPanel(null)}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* MODALS & DRAWERS                                              */}
      {/* ───────────────────────────────────────────────────────────── */}

      {/* 🗂️ History Vault Sliding Panel */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectHistoryItem={handleSelectHistoryItem}
        onDeleteItem={handleDeleteHistoryItem}
      />

      {/* 📁 Drag-and-Drop File & Image Upload Modal */}
      <FileUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onFileUpload={handleFileUpload}
      />

      {/* 📷 Camera Scanner OCR Modal (Front & Back Lens) */}
      <CameraScannerModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCodeExtracted={handleCodeExtractedFromCamera}
      />

      {/* ⚡ Algorithm Presets Modal */}
      <PresetsModal
        isOpen={isPresetsOpen}
        onClose={() => setIsPresetsOpen(false)}
        onSelectPreset={handleSelectPreset}
      />

      {/* 🔐 Firebase Authentication Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onUserAuthenticated={(user) => {
          setCurrentUser(user);
          performAnalysis(code, language, filename);
        }}
      />

      {/* 📖 Big-O Complexity Documentation Modal */}
      <DocsModal
        isOpen={isDocsOpen}
        onClose={() => setIsDocsOpen(false)}
      />

      {/* 🤖 Integrated AI Chatbot Drawer */}
      <ChatbotDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        context={{
          code,
          language,
          filename,
          timeComplexity: analysisResult?.timeComplexity.worstCase || 'O(n²)',
          spaceComplexity: analysisResult?.spaceComplexity.complexity || 'O(1)',
          efficiencyScore: analysisResult?.efficiency.score || 42,
          suggestions: analysisResult?.suggestions.map((s) => s.recommendation) || [],
        }}
        onReplaceCodeInEditor={(newCode) => {
          setCode(newCode);
          performAnalysis(newCode, language, filename);
        }}
      />

    </div>
  );
}
