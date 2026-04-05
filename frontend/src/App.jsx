// App.jsx
// Root component: orchestrates layout, state, and API calls.

import { useState } from 'react';
import Header from './components/Header';
import CodeEditor from './components/CodeEditor';
import DiagramPanel from './components/DiagramPanel';
import ExplanationPanel from './components/ExplanationPanel';
import LoadingOverlay from './components/LoadingOverlay';
import EmptyState from './components/EmptyState';
import { generateUML, explainUML } from './api';
import { SAMPLE_CPP } from './sampleCode';

export default function App() {
  // ─── State ───────────────────────────────────────────────────────────────

  const [code, setCode] = useState(SAMPLE_CPP);
  const [mode, setMode] = useState('strict'); // "strict" | "smart"

  const [isLoading, setIsLoading] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);

  const [result, setResult] = useState(null);      // { uml, imageUrl, parsed, stats }
  const [explanation, setExplanation] = useState(null);
  const [error, setError] = useState(null);

  // ─── Handlers ────────────────────────────────────────────────────────────

  /**
   * Send code to backend and receive UML diagram.
   */
  const handleGenerate = async () => {
    if (!code.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);
    setExplanation(null);

    try {
      const data = await generateUML(code, mode);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Request a text explanation of the current diagram.
   */
  const handleExplain = async () => {
    if (!result?.parsed) return;

    setIsExplaining(true);
    setExplanation(null);

    try {
      const data = await explainUML(result.parsed, mode);
      setExplanation(data.explanation);
    } catch (err) {
      setExplanation('Failed to generate explanation: ' + err.message);
    } finally {
      setIsExplaining(false);
    }
  };

  /**
   * Load sample code into the editor.
   */
  const handleLoadSample = () => {
    setCode(SAMPLE_CPP);
    setResult(null);
    setError(null);
    setExplanation(null);
  };

  /**
   * Clear everything.
   */
  const handleClear = () => {
    setCode('');
    setResult(null);
    setError(null);
    setExplanation(null);
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#0D0D0D] grid-bg flex flex-col">

      <Header mode={mode} onModeChange={setMode} />

      {/* Main layout */}
      <main className="flex-1 flex flex-col max-w-screen-xl mx-auto w-full px-6 py-6 gap-5">

        {/* Page title */}
        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-white tracking-tight">
              Code <span className="text-[#C6FF00]">→</span> UML Generator
            </h1>
            <p className="text-[#555] text-sm mt-1 font-body">
              Parse C++ source code into class diagrams automatically
            </p>
          </div>

          {/* Toolbar */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleLoadSample}
              className="text-xs font-mono px-3 py-1.5 border border-[#2a2a2a] text-[#555] hover:text-[#C8C8C8] hover:border-[#444] transition-colors"
            >
              Load Sample
            </button>
            <button
              onClick={handleClear}
              className="text-xs font-mono px-3 py-1.5 border border-[#2a2a2a] text-[#555] hover:text-[#C8C8C8] hover:border-[#444] transition-colors"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Two-column editor/output layout */}
        <div className="flex gap-5 flex-1 min-h-0" style={{ height: 'calc(100vh - 220px)' }}>

          {/* LEFT: Code input */}
          <div className="flex flex-col w-1/2 gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-[#444] uppercase tracking-widest">Input — C++ Source</span>
              <span className="text-[10px] font-mono text-[#333]">
                {code.split('\n').length} lines · {code.length} chars
              </span>
            </div>

            {/* Code editor */}
            <div className="flex-1 scanline">
              <CodeEditor
                value={code}
                onChange={setCode}
                disabled={isLoading}
              />
            </div>

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={isLoading || !code.trim()}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-[#0D0D0D] border-t-transparent rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <span className="text-base">⬡</span>
                  Generate UML
                </>
              )}
            </button>
          </div>

          {/* RIGHT: Output panel */}
          <div className="flex flex-col w-1/2 gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-[#444] uppercase tracking-widest">Output — Class Diagram</span>
              {result && (
                <span className="text-[10px] font-mono text-[#C6FF00]/60">
                  ● Generated
                </span>
              )}
            </div>

            {/* Output area */}
            <div className="flex-1 panel border-[#1e1e1e] overflow-hidden">
              {isLoading ? (
                <LoadingOverlay />
              ) : error ? (
                <ErrorState message={error} onRetry={handleGenerate} />
              ) : result ? (
                <DiagramPanel
                  imageUrl={result.imageUrl}
                  umlText={result.uml}
                  stats={result.stats}
                  onExplain={handleExplain}
                  isExplaining={isExplaining}
                />
              ) : (
                <EmptyState />
              )}
            </div>
          </div>
        </div>

        {/* Explanation panel (appears below when available) */}
        {explanation && (
          <ExplanationPanel
            explanation={explanation}
            onClose={() => setExplanation(null)}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-[#1a1a1a] py-3 px-6">
        <div className="max-w-screen-xl mx-auto flex items-center justify-between text-[11px] font-mono text-[#333]">
          <span>Code→UML · Regex-based C++ parser + PlantUML renderer</span>
          <span>PlantUML server: plantuml.com</span>
        </div>
      </footer>
    </div>
  );
}

// ─── Inline error state ──────────────────────────────────────────────────────

function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 px-8 text-center fade-in-up">
      <div className="w-10 h-10 border border-[#FF4D1C]/50 flex items-center justify-center">
        <span className="text-[#FF4D1C] text-lg">!</span>
      </div>
      <div>
        <p className="text-[#FF4D1C] text-sm font-mono mb-1">Parse Error</p>
        <p className="text-[#555] text-xs leading-relaxed max-w-xs">{message}</p>
      </div>
      <button
        onClick={onRetry}
        className="text-xs font-mono px-4 py-2 border border-[#FF4D1C]/30 text-[#FF4D1C]/70 hover:border-[#FF4D1C] hover:text-[#FF4D1C] transition-colors"
      >
        Try Again
      </button>
    </div>
  );
}
