import React from 'react';
export const TerminalSlider: React.FC<any> = ({ label, min, max, step = 1, value, onChange, suffix }) => (
  <div className="mb-4">
    <div className="flex justify-between items-end mb-2">
      <label className="terminal-label mb-0">{label}</label>
      <span className="text-terminal-green font-bold text-sm">{value}{suffix}</span>
    </div>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-terminal-green" />
  </div>
);
