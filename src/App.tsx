import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import MortgageCalculator from './pages/MortgageCalculator';
import MarginCalculator from './pages/MarginCalculator';
import { LayoutDashboard } from 'lucide-react';

const Navbar = () => (
  <nav className="border-b border-zinc-800 bg-black sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-terminal-green flex items-center justify-center rounded-sm"><LayoutDashboard className="text-black" size={20} /></div>
        <span className="font-bold text-lg tracking-tighter uppercase text-zinc-100">Wealth Strategy <span className="text-terminal-green">Calculator</span></span>
      </div>
      <div className="flex gap-1">
        <NavLink to="/" className={({ isActive }: any) => `px-4 py-2 text-xs font-bold uppercase tracking-widest border-b-2 ${isActive ? 'border-terminal-green text-terminal-green' : 'border-transparent text-zinc-500'}`}>Mortgage</NavLink>
        <NavLink to="/bbd" className={({ isActive }: any) => `px-4 py-2 text-xs font-bold uppercase tracking-widest border-b-2 ${isActive ? 'border-terminal-yellow text-terminal-yellow' : 'border-transparent text-zinc-500'}`}>BBD</NavLink>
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
