// LoadingOverlay.jsx
// Full-panel loading state shown while generating UML.

export default function LoadingOverlay() {
  const steps = [
    { label: 'Parsing classes', done: true },
    { label: 'Extracting relationships', done: true },
    { label: 'Generating PlantUML', done: false },
    { label: 'Rendering diagram', done: false },
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full gap-8 fade-in-up">

      {/* Animated grid pulse */}
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 border border-[#C6FF00]/20 animate-ping" style={{ animationDuration: '2s' }} />
        <div className="absolute inset-2 border border-[#C6FF00]/40 animate-ping" style={{ animationDuration: '2s', animationDelay: '0.3s' }} />
        <div className="absolute inset-4 border border-[#C6FF00]/60 animate-ping" style={{ animationDuration: '2s', animationDelay: '0.6s' }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-4 h-4 bg-[#C6FF00] animate-pulse" />
        </div>
      </div>

      {/* Step list */}
      <div className="flex flex-col gap-2 w-52">
        {steps.map((step, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
              step.done
                ? 'bg-[#C6FF00]'
                : 'bg-[#C6FF00] animate-pulse'
            }`} />
            <span className={`text-xs font-mono ${
              step.done ? 'text-[#555]' : 'text-[#aaa]'
            }`}>
              {step.label}
              {!step.done && <span className="blink">_</span>}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
