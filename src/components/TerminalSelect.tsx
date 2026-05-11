import React from 'react';

interface TerminalSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: { value: string | number; label: string }[];
}

export const TerminalSelect: React.FC<TerminalSelectProps> = ({ label, options, ...props }) => (
  <div className="mb-4">
    <label className="terminal-label">{label}</label>
    <select className="terminal-input bg-zinc-950 appearance-none cursor-pointer" {...props}>
      {options.map((opt) => <option key={opt.value} value={opt.value} className="bg-black text-terminal-green">{opt.label}</option>)}
    </select>
  </div>
);
