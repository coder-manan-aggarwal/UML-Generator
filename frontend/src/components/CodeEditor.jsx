// CodeEditor.jsx
// Textarea with line numbers for C++ code input.

import { useRef, useState } from 'react';

export default function CodeEditor({ value, onChange, disabled }) {
  const textareaRef = useRef(null);
  const lineCount = value.split('\n').length;

  return (
    <div className="relative flex h-full border border-[#222] bg-[#0a0a0a] overflow-hidden group focus-within:border-[#C6FF00]/40 transition-colors duration-200">

      {/* Line numbers */}
      <div
        className="select-none py-4 px-3 text-right text-[#333] font-mono text-[12px] leading-[1.7] bg-[#0d0d0d] border-r border-[#1a1a1a] min-w-[3rem] overflow-hidden"
        aria-hidden="true"
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i + 1}>{i + 1}</div>
        ))}
      </div>

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        className="flex-1 bg-transparent code-textarea text-[#E8E8E8] p-4 outline-none resize-none overflow-auto disabled:opacity-50 disabled:cursor-not-allowed w-full"
        placeholder="// Paste your C++ code here..."
        style={{ minHeight: '100%' }}
        onKeyDown={e => {
          // Handle Tab key for indentation
          if (e.key === 'Tab') {
            e.preventDefault();
            const start = e.target.selectionStart;
            const end = e.target.selectionEnd;
            const newValue = value.substring(0, start) + '  ' + value.substring(end);
            onChange(newValue);
            // Move cursor after the inserted spaces
            requestAnimationFrame(() => {
              e.target.selectionStart = e.target.selectionEnd = start + 2;
            });
          }
        }}
      />

      {/* Corner label */}
      <div className="absolute top-2 right-3 text-[#2a2a2a] text-[10px] font-mono pointer-events-none">
        C++
      </div>
    </div>
  );
}