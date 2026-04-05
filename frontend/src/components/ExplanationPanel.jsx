// ExplanationPanel.jsx
// Shows the AI/rule-based explanation of the UML diagram.

export default function ExplanationPanel({ explanation, onClose }) {
  // Parse markdown-like bold (**text**) and bullet points for display
  const renderLine = (line, index) => {
    if (!line.trim()) return <div key={index} className="h-3" />;

    // Section headers: **text**
    if (line.startsWith('**') && line.endsWith('**')) {
      return (
        <h3 key={index} className="text-[#C6FF00] font-mono text-xs font-bold mt-4 mb-1 uppercase tracking-widest">
          {line.replace(/\*\*/g, '')}
        </h3>
      );
    }

    // Bold inline: replace **x** with styled span
    const parts = line.split(/\*\*(.*?)\*\*/g);
    const rendered = parts.map((part, i) =>
      i % 2 === 1
        ? <span key={i} className="text-white font-medium">{part}</span>
        : part
    );

    return (
      <p key={index} className="text-[#888] text-sm leading-relaxed font-body">
        {rendered}
      </p>
    );
  };

  const lines = explanation.split('\n');

  return (
    <div className="panel border-[#1e1e1e] fade-in-up">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-[#1e1e1e]">
        <div className="flex items-center gap-2">
          <span className="text-[#C6FF00] text-sm">✦</span>
          <span className="font-mono text-xs text-[#C6FF00] tracking-widest uppercase">Diagram Explanation</span>
        </div>
        <button
          onClick={onClose}
          className="text-[#444] hover:text-white text-lg leading-none transition-colors"
          aria-label="Close"
        >
          ×
        </button>
      </div>

      {/* Content */}
      <div className="px-5 py-4 max-h-72 overflow-y-auto">
        {lines.map((line, i) => renderLine(line, i))}
      </div>
    </div>
  );
}
