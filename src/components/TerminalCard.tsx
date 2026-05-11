import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface TerminalCardProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
  accentColor?: 'green' | 'yellow' | 'red' | 'blue' | 'zinc';
}

export const TerminalCard: React.FC<TerminalCardProps> = ({ children, title, className, accentColor = 'zinc' }) => {
  const accentClasses = {
    green: 'border-t-terminal-green',
    yellow: 'border-t-terminal-yellow',
    red: 'border-t-terminal-red',
    blue: 'border-t-terminal-blue',
    zinc: 'border-t-zinc-800',
  };

  return (
    <div className={cn('terminal-card border-t-2', accentClasses[accentColor], className)}>
      {title && <h3 className="terminal-heading">{title}</h3>}
      {children}
    </div>
  );
};
