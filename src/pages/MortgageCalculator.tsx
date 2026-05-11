import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TerminalCard } from '../components/TerminalCard';
import { TerminalInput } from '../components/TerminalInput';
import { TerminalSelect } from '../components/TerminalSelect';
import { type MortgageInputs, calculateMortgageStats, runProjections } from '../utils/mortgageMath';
import { formatCurrency, formatPercent } from '../utils/formatters';

const MortgageCalculator: React.FC = () => {
  const [inputs, setInputs] = useState<MortgageInputs>({
    mortgageBalance: 400000, interestRate: 6.87, remainingTerm: 30, purchasePrice: 500000, currentValue: 520000,
    pmiRate: 0.80, age: 35, yearsToRetirement: 30, extraCash: 500, investmentAccount: 'Taxable',
    expectedReturn: 7, inflationRate: 3.0, filingStatus: 'Single', marginalTaxRate: 24, stateTaxRate: 0, otherDeductions: 8000,
  });

  const stats = useMemo(() => calculateMortgageStats(inputs), [inputs]);
  const projections = useMemo(() => runProjections(inputs), [inputs]);

  const handleChange = <K extends keyof MortgageInputs>(key: K, value: MortgageInputs[K]) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  };

  const chartData = useMemo(() => {
    const data = [];
    for (let i = 0; i < projections.scheduleA.length; i += 12) {
      data.push({
        year: `Yr ${i / 12}`,
        payoffBalance: projections.scheduleA[i]?.balance || 0,
        investPortfolio: projections.scheduleB[i]?.value || 0,
      });
    }
    return data;
  }, [projections]);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tighter text-terminal-green mb-2 uppercase">Mortgage vs. Invest Strategy</h1>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <TerminalCard accentColor={stats.zone === 'Green' ? 'green' : stats.zone === 'Red' ? 'red' : 'yellow'}>
          <div className="text-center"><p className="terminal-label">Verdict</p><p className={`text-lg font-bold ${stats.zone === 'Green' ? 'text-terminal-green' : stats.zone === 'Red' ? 'text-terminal-red' : 'text-terminal-yellow'}`}>{stats.zone.toUpperCase()} ZONE</p></div>
        </TerminalCard>
        <TerminalCard><div className="text-center"><p className="terminal-label">After-Tax Rate</p><p className="text-2xl font-bold text-white">{formatPercent(stats.afterTaxRate)}</p></div></TerminalCard>
        <TerminalCard><div className="text-center"><p className="terminal-label">Break-Even Return</p><p className="text-2xl font-bold text-terminal-blue">{formatPercent(stats.afterTaxRate)}</p></div></TerminalCard>
        <TerminalCard><div className="text-center"><p className="terminal-label">Monthly Payment</p><p className="text-2xl font-bold text-white">{formatCurrency(stats.monthlyPayment)}</p></div></TerminalCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <TerminalCard title="Loan Parameters">
            <TerminalInput label="Mortgage Balance" prefix="$" value={inputs.mortgageBalance} onChange={(e: any) => handleChange('mortgageBalance', Number(e.target.value))} />
            <TerminalInput label="Interest Rate" suffix="%" step="0.01" value={inputs.interestRate} onChange={(e: any) => handleChange('interestRate', Number(e.target.value))} />
            <TerminalInput label="Remaining Term" suffix="YRS" value={inputs.remainingTerm} onChange={(e: any) => handleChange('remainingTerm', Number(e.target.value))} />
          </TerminalCard>
          <TerminalCard title="Investment & Tax">
            <TerminalSelect label="Account" value={inputs.investmentAccount} onChange={(e: any) => handleChange('investmentAccount', e.target.value as any)} options={[{value:'Taxable',label:'Taxable'},{value:'Traditional',label:'Traditional'},{value:'Roth',label:'Roth'}]} />
            <TerminalInput label="Exp. Return" suffix="%" value={inputs.expectedReturn} onChange={(e: any) => handleChange('expectedReturn', Number(e.target.value))} />
          </TerminalCard>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {stats.hasPMI && <TerminalCard accentColor="red"><p className="text-terminal-red font-bold">PMI ACTIVE: Effective Rate {formatPercent(stats.effectiveRateWithPMI)}</p></TerminalCard>}

          <TerminalCard title="30-Year Projection">
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="year" stroke="#71717a" />
                  <YAxis stroke="#71717a" tickFormatter={(val) => `$${val/1000}k`} />
                  <Tooltip formatter={(val: any) => formatCurrency(val)} contentStyle={{backgroundColor:'#000'}} />
                  <Legend />
                  <Area name="Portfolio" type="monotone" dataKey="investPortfolio" stroke="#00ff41" fill="#00ff41" fillOpacity={0.1} />
                  <Area name="Mortgage" type="monotone" dataKey="payoffBalance" stroke="#ff3131" fill="#ff3131" fillOpacity={0.1} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </TerminalCard>
        </div>
      </div>
    </div>
  );
};
export default MortgageCalculator;
