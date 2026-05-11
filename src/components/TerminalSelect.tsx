import React from 'react';
export const TerminalSelect: React.FC<any> = ({ label, options, ...props }) => (
  <div className="mb-4">
    <label className="terminal-label">{label}</label>
    <select className="terminal-input bg-zinc-950 appearance-none cursor-pointer" {...props}>
      {options.map((opt: any) => <option key={opt.value} value={opt.value} className="bg-black text-terminal-green">{opt.label}</option>)}
    </select>
  </div>
);
