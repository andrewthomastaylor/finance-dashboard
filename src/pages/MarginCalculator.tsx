import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TerminalCard } from '../components/TerminalCard';
import { TerminalInput } from '../components/TerminalInput';
import { TerminalSelect } from '../components/TerminalSelect';
import { TerminalSlider } from '../components/TerminalSlider';
import { type MarginInputs, calculateMarginStats, runCrashTests, runBBDProjections } from '../utils/marginMath';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { Shield, Skull, AlertCircle } from 'lucide-react';

const MarginCalculator: React.FC = () => {
  const [inputs, setInputs] = useState<MarginInputs>({
    portfolioValue: 1000000, costBasis: 400000, composition: { indexFunds: 80, stocks: 10, bonds: 10 },
    expectedReturn: 7, dividendYield: 1.5, loanType: 'Margin', broker: 'IBKR', desiredLTV: 20, sofrRate: 3.60,
    manualSpread: 0, filingStatus: 'MFJ', marginalTaxRate: 37, stateTaxRate: 0, magi: 300000,
    loanUse: 'Living', mixedInvestmentPercent: 0, maintenanceMargin: 25, estateFilingStatus: 'Married', estateExemption: 30000000,
  });

  const stats = useMemo(() => calculateMarginStats(inputs), [inputs]);
  const crashTests = useMemo(() => runCrashTests(inputs.portfolioValue, stats.triggerValue), [inputs.portfolioValue, stats.triggerValue]);
  const projections = useMemo(() => runBBDProjections(inputs), [inputs]);

  const handleChange = <K extends keyof MarginInputs>(key: K, value: MarginInputs[K]) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  };

  const handleCompChange = (key: keyof typeof inputs.composition, value: number) => {
    setInputs(prev => {
        const newComp = { ...prev.composition, [key]: value };
        return { ...prev, composition: newComp };
    });
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tighter text-terminal-yellow mb-2 uppercase">Buy, Borrow, Die (BBD)</h1>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <TerminalCard className="lg:col-span-2" accentColor={stats.crashToTrigger > 50 ? 'green' : 'red'}>
           <div className="flex justify-between items-start">
             <div>
               <p className="terminal-label">Safety: {stats.safetyVerdict}</p>
               <p className="text-2xl font-bold text-terminal-green">{stats.crashToTrigger.toFixed(1)}% Crash Room</p>
             </div>
             <Shield className={stats.crashToTrigger > 50 ? 'text-terminal-green' : 'text-terminal-red'} />
           </div>
        </TerminalCard>
        <TerminalCard><p className="terminal-label">After-Tax Rate</p><p className="text-2xl font-bold">{formatPercent(stats.afterTaxRate)}</p><p className="text-[10px] text-zinc-500">Gross: {formatPercent(stats.grossRate)}</p></TerminalCard>
        <TerminalCard accentColor={stats.netSpread > 0 ? 'green' : 'red'}><p className="terminal-label">Verdict</p><p className="text-xl font-bold">{stats.verdict}</p></TerminalCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <TerminalCard title="Portfolio">
            <TerminalInput label="Total Value" prefix="$" value={inputs.portfolioValue} onChange={(e) => handleChange('portfolioValue', Number(e.target.value))} />
            <TerminalInput label="Cost Basis" prefix="$" value={inputs.costBasis} onChange={(e) => handleChange('costBasis', Number(e.target.value))} />
            <div className="space-y-4 mt-4">
               <TerminalSlider label="Index Funds" min={0} max={100} value={inputs.composition.indexFunds} onChange={(v) => handleCompChange('indexFunds', v)} suffix="%" />
               <TerminalSlider label="Stocks" min={0} max={100} value={inputs.composition.stocks} onChange={(v) => handleCompChange('stocks', v)} suffix="%" />
               <TerminalSlider label="Bonds" min={0} max={100} value={inputs.composition.bonds} onChange={(v) => handleCompChange('bonds', v)} suffix="%" />
            </div>
          </TerminalCard>
          <TerminalCard title="Loan Specs">
            <TerminalSlider label="Desired LTV" min={5} max={65} value={inputs.desiredLTV} onChange={(val) => handleChange('desiredLTV', val)} suffix="%" />
            <TerminalSelect label="Broker" value={inputs.broker} onChange={(e) => handleChange('broker', /* eslint-disable-next-line @typescript-eslint/no-explicit-any */ e.target.value as any)} options={[{value:'IBKR',label:'IBKR'},{value:'Fidelity',label:'Fidelity'},{value:'Schwab',label:'Schwab'},{value:'Morgan Stanley',label:'Morgan Stanley'},{value:'Other',label:'Other'}]} />
            <TerminalInput label="SOFR Rate" suffix="%" value={inputs.sofrRate} onChange={(e) => handleChange('sofrRate', Number(e.target.value))} />
            {inputs.broker === 'Other' && <TerminalInput label="Manual Spread" suffix="%" value={inputs.manualSpread} onChange={(e) => handleChange('manualSpread', Number(e.target.value))} />}
          </TerminalCard>
        </div>

        <div className="lg:col-span-2 space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TerminalCard title="Sell Today Cost" accentColor="red">
                <p className="text-2xl font-bold text-terminal-red">{formatCurrency(stats.taxOnSelling)}</p>
                <p className="text-xs text-zinc-500">Immediate Tax Hit</p>
              </TerminalCard>
              <TerminalCard title="Step-Up Benefit" accentColor="green">
                <p className="text-2xl font-bold text-terminal-green">{formatCurrency(projections.taxPermanentlyEliminated)}</p>
                <p className="text-xs text-zinc-500">Tax Saved at Death</p>
              </TerminalCard>
           </div>

           <TerminalCard title="Crash Survival Stress Test">
              <div className="space-y-2">
                {crashTests.map(t => (
                  <div key={t.name} className="flex justify-between items-center py-2 border-b border-zinc-800 last:border-0">
                    <span className="text-sm font-bold">{t.name} (-{t.drop}%)</span>
                    <div className="flex items-center gap-2">
                       <span className="text-xs text-zinc-500">{formatCurrency(t.troughValue)}</span>
                       {t.survived ? <Shield size={14} className="text-terminal-green" /> : <Skull size={14} className="text-terminal-red" />}
                       <span className={`text-xs font-bold ${t.survived ? 'text-terminal-green' : 'text-terminal-red'}`}>{t.survived ? 'SURVIVED' : 'MARGIN CALL'}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-zinc-800">
                <p className="text-[10px] text-zinc-500">Maintenance Margin: {stats.blendedMaintenance.toFixed(1)}% (Blended by composition)</p>
                <p className="text-[10px] text-zinc-500">Trigger Value: {formatCurrency(stats.triggerValue)}</p>
              </div>
           </TerminalCard>

           <TerminalCard title="BBD Path vs Sell Path (30 Years)">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={projections.data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="year" stroke="#71717a" />
                    <YAxis stroke="#71717a" tickFormatter={(val) => `$${val/1000000}M`} />
                    <Tooltip formatter={(/* eslint-disable-next-line @typescript-eslint/no-explicit-any */ val: any) => formatCurrency(val)} contentStyle={{backgroundColor:'#000'}} />
                    <Legend />
                    <Line name="BBD Path" type="monotone" dataKey="bbdNetValue" stroke="#ffcf00" dot={false} strokeWidth={2} />
                    <Line name="Sell Today" type="monotone" dataKey="sellValue" stroke="#007bff" dot={false} strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
           </TerminalCard>

           <TerminalCard accentColor="blue" title="IRC 163(d) Deduction">
              <div className="flex gap-4">
                 <AlertCircle className="text-terminal-blue shrink-0" />
                 <p className="text-xs text-zinc-400">Interest used for living expenses is NOT deductible. Your current use: <span className="text-white uppercase font-bold">{inputs.loanUse}</span>. {inputs.loanUse === 'Investment' ? "Applying marginal tax benefit to interest cost." : "No tax benefit applied."}</p>
              </div>
           </TerminalCard>
        </div>
      </div>
    </div>
  );
};
export default MarginCalculator;
