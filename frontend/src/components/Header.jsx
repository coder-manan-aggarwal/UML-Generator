// Header.jsx
// Top navigation bar with logo and mode toggle.

export default function Header({ mode, onModeChange }) {
  return (
    <header className="border-b border-[#1e1e1e] bg-[#0D0D0D]/90 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-screen-xl mx-auto px-6 h-14 flex items-center justify-between">

        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 border border-[#C6FF00] flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="1" y="1" width="5" height="5" stroke="#C6FF00" strokeWidth="1.5" />
              <rect x="8" y="1" width="5" height="5" stroke="#C6FF00" strokeWidth="1.5" />
              <rect x="1" y="8" width="5" height="5" stroke="#C6FF00" strokeWidth="1.5" />
              <line x1="6" y1="3.5" x2="8" y2="3.5" stroke="#C6FF00" strokeWidth="1.5" />
              <line x1="3.5" y1="6" x2="3.5" y2="8" stroke="#C6FF00" strokeWidth="1.5" />
            </svg>
          </div>
          <span className="font-display font-bold text-sm tracking-widest uppercase text-white">
            Code<span className="text-[#C6FF00]">→</span>UML
          </span>
          <span className="tag border-[#333] text-[#555] ml-1">v1.0</span>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#555] font-mono mr-1">MODE</span>
          <div className="flex border border-[#2a2a2a] overflow-hidden">
            <button
              onClick={() => onModeChange('strict')}
              className={`px-4 py-1.5 text-xs font-mono font-medium transition-all duration-150 ${
                mode === 'strict'
                  ? 'bg-[#C6FF00] text-[#0D0D0D]'
                  : 'text-[#666] hover:text-[#C8C8C8]'
              }`}
            >
              STRICT
            </button>
            <button
              onClick={() => onModeChange('smart')}
              className={`px-4 py-1.5 text-xs font-mono font-medium transition-all duration-150 ${
                mode === 'smart'
                  ? 'bg-[#C6FF00] text-[#0D0D0D]'
                  : 'text-[#666] hover:text-[#C8C8C8]'
              }`}
            >
              SMART
            </button>
          </div>
          {mode === 'smart' && (
            <span className="tag border-[#C6FF00]/30 text-[#C6FF00]/70 text-[10px]">AI</span>
          )}
        </div>

      </div>
    </header>
  );
}