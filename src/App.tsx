import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import MortgageCalculator from './pages/MortgageCalculator';
import MarginCalculator from './pages/MarginCalculator';
import { LayoutDashboard } from 'lucide-react';

const Navbar = () => (
  <nav className="border-b border-zinc-800 bg-black sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-terminal-green flex items-center justify-center rounded-sm">
          <LayoutDashboard className="text-black" size={20} />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-lg tracking-tighter uppercase text-zinc-100 leading-none">Wealth Strategy <span className="text-terminal-green">Calculator</span></span>
          <span className="text-[8px] text-zinc-500 uppercase tracking-widest mt-1 flex items-center gap-1">
            <span className="w-1 h-1 bg-terminal-green rounded-full animate-pulse" /> System Active // Terminal V1.0
          </span>
        </div>
      </div>
      <div className="flex gap-1">
        <NavLink to="/" className={({ isActive }: { isActive: boolean }) => `px-4 py-2 text-xs font-bold uppercase tracking-widest border-b-2 transition-all ${isActive ? 'border-terminal-green text-terminal-green bg-terminal-green/5' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}>Mortgage</NavLink>
        <NavLink to="/bbd" className={({ isActive }: { isActive: boolean }) => `px-4 py-2 text-xs font-bold uppercase tracking-widest border-b-2 transition-all ${isActive ? 'border-terminal-yellow text-terminal-yellow bg-terminal-yellow/5' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}>BBD Strategy</NavLink>
      </div>
    </div>
  </nav>
);

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background text-foreground font-mono">
        <Navbar />
        <main><Routes><Route path="/" element={<MortgageCalculator />} /><Route path="/bbd" element={<MarginCalculator />} /></Routes></main>
      </div>
    </Router>
  );
}
