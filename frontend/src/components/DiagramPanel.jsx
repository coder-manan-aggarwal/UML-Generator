// DiagramPanel.jsx
// Displays the generated UML diagram image with zoom and download controls.

import { useState } from 'react';

export default function DiagramPanel({ imageUrl, umlText, stats, onExplain, isExplaining }) {
  const [zoom, setZoom] = useState(100);
  const [showUML, setShowUML] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleDownload = () => {
    // Open image in new tab (user can save from there)
    window.open(imageUrl, '_blank');
  };

  const handleCopyUML = () => {
    navigator.clipboard.writeText(umlText);
  };

  return (
    <div className="flex flex-col h-full fade-in-up">

      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1e1e1e] bg-[#0f0f0f]">
        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-[#C6FF00]">DIAGRAM</span>

          {/* Stats */}
          {stats && (
            <div className="flex gap-3 text-[11px] font-mono text-[#555]">
              <span>{stats.classCount} class{stats.classCount !== 1 ? 'es' : ''}</span>
              <span>·</span>
              <span>{stats.relationshipCount} relation{stats.relationshipCount !== 1 ? 's' : ''}</span>
              <span>·</span>
              <span className={stats.mode === 'smart' ? 'text-[#C6FF00]' : ''}>{stats.mode}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Zoom controls */}
          <div className="flex items-center gap-1 border border-[#222] px-2 py-1">
            <button
              onClick={() => setZoom(z => Math.max(30, z - 20))}
              className="text-[#666] hover:text-white text-sm w-5 h-5 flex items-center justify-center"
            >−</button>
            <span className="text-[10px] font-mono text-[#555] w-8 text-center">{zoom}%</span>
            <button
              onClick={() => setZoom(z => Math.min(200, z + 20))}
              className="text-[#666] hover:text-white text-sm w-5 h-5 flex items-center justify-center"
            >+</button>
          </div>

          {/* Toggle UML source */}
          <button
            onClick={() => setShowUML(s => !s)}
            className={`text-[11px] font-mono px-3 py-1 border transition-colors duration-150 ${
              showUML
                ? 'border-[#C6FF00]/50 text-[#C6FF00]'
                : 'border-[#2a2a2a] text-[#555] hover:text-[#C8C8C8]'
            }`}
          >
            {showUML ? 'HIDE SRC' : 'VIEW SRC'}
          </button>

          {/* Copy UML */}
          {showUML && (
            <button
              onClick={handleCopyUML}
              className="text-[11px] font-mono px-3 py-1 border border-[#2a2a2a] text-[#555] hover:text-[#C8C8C8] transition-colors"
            >
              COPY
            </button>
          )}

          {/* Download */}
          <button
            onClick={handleDownload}
            className="text-[11px] font-mono px-3 py-1 border border-[#C6FF00]/30 text-[#C6FF00]/70 hover:text-[#C6FF00] hover:border-[#C6FF00] transition-colors"
          >
            ↗ OPEN
          </button>
        </div>
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-auto bg-[#080808] relative">
        {showUML ? (
          // PlantUML source code view
          <pre className="p-5 text-[12px] font-mono text-[#aaa] leading-relaxed whitespace-pre overflow-auto h-full">
            <code>{umlText}</code>
          </pre>
        ) : (
          // Diagram image view
          <div className="min-h-full flex items-center justify-center p-6">
            {imgError ? (
              <div className="text-center text-[#555]">
                <div className="text-3xl mb-3">⚠</div>
                <p className="text-sm font-mono">Failed to load image from PlantUML server.</p>
                <p className="text-xs mt-1 text-[#333]">Check your internet connection.</p>
                <button
                  onClick={() => setImgError(false)}
                  className="mt-3 text-xs text-[#C6FF00] hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : (
              <img
                src={imageUrl}
                alt="UML Class Diagram"
                onError={() => setImgError(true)}
                style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'center center' }}
                className="max-w-none transition-transform duration-200 shadow-2xl"
              />
            )}
          </div>
        )}
      </div>

      {/* Explain button */}
      <div className="border-t border-[#1e1e1e] px-4 py-3 bg-[#0f0f0f] flex items-center gap-3">
        <button
          onClick={onExplain}
          disabled={isExplaining}
          className="btn-secondary text-sm flex items-center gap-2"
        >
          {isExplaining ? (
            <>
              <span className="w-3 h-3 border border-[#C6FF00] border-t-transparent rounded-full animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <span>✦</span> Explain Diagram
            </>
          )}
        </button>
        <span className="text-[11px] text-[#444] font-mono">
          AI-powered structural analysis
        </span>
      </div>
    </div>
  );
}