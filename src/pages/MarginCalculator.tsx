import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TerminalCard } from '../components/TerminalCard';
import { TerminalInput } from '../components/TerminalInput';
import { TerminalSelect } from '../components/TerminalSelect';
import { TerminalSlider } from '../components/TerminalSlider';
import { type MarginInputs, calculateMarginStats, runCrashTests, runBBDProjections } from '../utils/marginMath';
import { formatCurrency, formatPercent } from '../utils/formatters';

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

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tighter text-terminal-yellow mb-2 uppercase">Buy, Borrow, Die (BBD)</h1>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <TerminalCard className="lg:col-span-2">
           <p className="terminal-label">Safety: {stats.safetyVerdict}</p>
           <p className="text-2xl font-bold text-terminal-green">{stats.crashToTrigger.toFixed(1)}% Crash Room</p>
        </TerminalCard>
        <TerminalCard><p className="terminal-label">After-Tax Rate</p><p className="text-2xl font-bold">{formatPercent(stats.afterTaxRate)}</p></TerminalCard>
        <TerminalCard><p className="terminal-label">Verdict</p><p className="text-xl font-bold">{stats.verdict}</p></TerminalCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <TerminalCard title="Inputs">
            <TerminalInput label="Portfolio" prefix="$" value={inputs.portfolioValue} onChange={(e: any) => handleChange('portfolioValue', Number(e.target.value))} />
            <TerminalSlider label="LTV" min={5} max={65} value={inputs.desiredLTV} onChange={(val: any) => handleChange('desiredLTV', val)} suffix="%" />
            <TerminalSelect label="Broker" value={inputs.broker} onChange={(e: any) => handleChange('broker', e.target.value as any)} options={[{value:'IBKR',label:'IBKR'},{value:'Fidelity',label:'Fidelity'}]} />
          </TerminalCard>
        </div>
        <div className="lg:col-span-2 space-y-6">
           <TerminalCard title="Crash Tests">
              {crashTests.map(t => (
                <div key={t.name} className="flex justify-between py-2 border-b border-zinc-800 last:border-0">
                  <span className="text-zinc-100">{t.name}</span>
                  <span className={t.survived ? 'text-terminal-green' : 'text-terminal-red'}>{t.survived ? 'SURVIVED' : 'MARGIN CALL'}</span>
                </div>
              ))}
           </TerminalCard>
           <TerminalCard title="BBD Projection">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={projections.data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="year" stroke="#71717a" />
                    <YAxis stroke="#71717a" tickFormatter={(val) => `$${val/1000000}M`} />
                    <Tooltip formatter={(val: any) => formatCurrency(val)} contentStyle={{backgroundColor:'#000'}} />
                    <Line name="BBD Net" type="monotone" dataKey="bbdValue" stroke="#ffcf00" dot={false} />
                    <Line name="Sell Net" type="monotone" dataKey="sellValue" stroke="#007bff" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
           </TerminalCard>
        </div>
      </div>
    </div>
  );
};
export default MarginCalculator;
