// EmptyState.jsx
// Shown in the output panel before any diagram is generated.

export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 text-center px-8 select-none">

      {/* UML placeholder graphic */}
      <div className="relative opacity-20">
        <svg width="120" height="100" viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Class boxes */}
          <rect x="35" y="4" width="50" height="36" stroke="#C6FF00" strokeWidth="1.5" />
          <line x1="35" y1="16" x2="85" y2="16" stroke="#C6FF00" strokeWidth="1" />
          <line x1="35" y1="26" x2="85" y2="26" stroke="#C6FF00" strokeWidth="0.5" strokeDasharray="2 2" />

          <rect x="2" y="60" width="46" height="32" stroke="#C6FF00" strokeWidth="1.5" />
          <line x1="2" y1="71" x2="48" y2="71" stroke="#C6FF00" strokeWidth="1" />

          <rect x="72" y="60" width="46" height="32" stroke="#C6FF00" strokeWidth="1.5" />
          <line x1="72" y1="71" x2="118" y2="71" stroke="#C6FF00" strokeWidth="1" />

          {/* Arrows */}
          <line x1="25" y1="60" x2="50" y2="40" stroke="#C6FF00" strokeWidth="1" />
          <line x1="95" y1="60" x2="70" y2="40" stroke="#C6FF00" strokeWidth="1" />
          <polygon points="55,40 45,36 50,46" fill="#C6FF00" />
          <polygon points="65,40 75,36 70,46" fill="#C6FF00" />

          {/* Text lines (simulated) */}
          <line x1="42" y1="22" x2="78" y2="22" stroke="#C6FF00" strokeWidth="1" opacity="0.6" />
          <line x1="42" y1="31" x2="70" y2="31" stroke="#C6FF00" strokeWidth="0.8" opacity="0.4" />
          <line x1="42" y1="35" x2="65" y2="35" stroke="#C6FF00" strokeWidth="0.8" opacity="0.4" />
        </svg>
      </div>

      <div className="space-y-2">
        <p className="text-[#333] text-xs font-mono uppercase tracking-widest">Awaiting input</p>
        <p className="text-[#2a2a2a] text-sm">
          Paste your C++ code and click<br />
          <span className="text-[#444] font-mono">Generate UML</span> to see the diagram
        </p>
      </div>

      {/* Mini feature list */}
      <div className="flex flex-col gap-1.5 text-[11px] font-mono text-[#2a2a2a]">
        {['Classes & structs', 'Inheritance chains', 'Associations', 'Methods & fields'].map(f => (
          <div key={f} className="flex items-center gap-2">
            <span className="text-[#333]">◦</span>
            <span>{f}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
