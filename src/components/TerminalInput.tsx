import React from 'react';

interface TerminalInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  suffix?: string;
  prefix?: string;
}

export const TerminalInput: React.FC<TerminalInputProps> = ({ label, suffix, prefix, ...props }) => (
  <div className="mb-4">
    <label className="terminal-label">{label}</label>
    <div className="relative flex items-center">
      {prefix && <span className="absolute left-3 text-zinc-500 font-mono text-sm">{prefix}</span>}
      <input className={`terminal-input ${prefix ? 'pl-8' : ''} ${suffix ? 'pr-12' : ''}`} {...props} />
      {suffix && <span className="absolute right-3 text-zinc-500 font-mono text-sm">{suffix}</span>}
    </div>
  </div>
);
