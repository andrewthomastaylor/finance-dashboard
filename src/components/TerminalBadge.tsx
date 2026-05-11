import React from 'react';

interface TerminalBadgeProps {
  label: string;
  variant?: 'green' | 'yellow' | 'red' | 'blue' | 'zinc';
  size?: 'sm' | 'md' | 'lg';
}

export const TerminalBadge: React.FC<TerminalBadgeProps> = ({ label, variant = 'zinc', size = 'md' }) => {
  const variants: Record<string, string> = {
    green: 'bg-terminal-green/10 text-terminal-green border-terminal-green/30',
    yellow: 'bg-terminal-yellow/10 text-terminal-yellow border-terminal-yellow/30',
    red: 'bg-terminal-red/10 text-terminal-red border-terminal-red/30',
    blue: 'bg-terminal-blue/10 text-terminal-blue border-terminal-blue/30',
    zinc: 'bg-zinc-800/10 text-zinc-400 border-zinc-700/30',
  };
  const sizes: Record<string, string> = { sm: 'text-[10px] px-1.5 py-0.5', md: 'text-xs px-2.5 py-1', lg: 'text-sm px-4 py-1.5' };
  return <span className={`inline-block border font-bold uppercase tracking-tighter rounded-sm ${variants[variant]} ${sizes[size]}`}>{label}</span>;
};
