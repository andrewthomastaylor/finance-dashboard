import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TerminalCard } from '../components/TerminalCard';
import { TerminalInput } from '../components/TerminalInput';
import { TerminalSelect } from '../components/TerminalSelect';
import { type MortgageInputs, calculateMortgageStats, runProjections, getStandardDeduction } from '../utils/mortgageMath';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { AlertTriangle, Info, Scale } from 'lucide-react';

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

  const fedBrackets = [
    { value: 10, label: '10%' },
    { value: 12, label: '12%' },
    { value: 22, label: '22%' },
    { value: 24, label: '24%' },
    { value: 32, label: '32%' },
    { value: 35, label: '35%' },
    { value: 37, label: '37%' },
  ];

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tighter text-terminal-green mb-2 uppercase">Mortgage vs. Invest Strategy</h1>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <TerminalCard accentColor={stats.zone === 'Green' ? 'green' : stats.zone === 'Red' ? 'red' : 'yellow'}>
          <div className="text-center"><p className="terminal-label">Verdict</p><p className={`text-lg font-bold ${stats.zone === 'Green' ? 'text-terminal-green' : stats.zone === 'Red' ? 'text-terminal-red' : 'text-terminal-yellow'}`}>{stats.zone.toUpperCase()} ZONE</p></div>
        </TerminalCard>
        <TerminalCard><div className="text-center"><p className="terminal-label">After-Tax Rate</p><p className="text-2xl font-bold text-white">{formatPercent(stats.afterTaxRate)}</p><p className="text-[10px] text-zinc-500">Real: {formatPercent(stats.realAfterTaxMortgageRate)}</p></div></TerminalCard>
        <TerminalCard><div className="text-center"><p className="terminal-label">Break-Even Return</p><p className="text-2xl font-bold text-terminal-blue">{formatPercent(stats.afterTaxRate)}</p></div></TerminalCard>
        <TerminalCard><div className="text-center"><p className="terminal-label">Monthly Payment</p><p className="text-2xl font-bold text-white">{formatCurrency(stats.monthlyPayment)}</p></div></TerminalCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <TerminalCard title="Loan Parameters">
            <TerminalInput label="Mortgage Balance" prefix="$" value={inputs.mortgageBalance} onChange={(e) => handleChange('mortgageBalance', Number(e.target.value))} />
            <TerminalInput label="Interest Rate" suffix="%" step="0.01" value={inputs.interestRate} onChange={(e) => handleChange('interestRate', Number(e.target.value))} />
            <TerminalInput label="Remaining Term" suffix="YRS" value={inputs.remainingTerm} onChange={(e) => handleChange('remainingTerm', Number(e.target.value))} />
            <TerminalInput label="Home Value" prefix="$" value={inputs.currentValue} onChange={(e) => handleChange('currentValue', Number(e.target.value))} />
          </TerminalCard>
          <TerminalCard title="Investment & Tax">
            <TerminalSelect label="Account" value={inputs.investmentAccount} onChange={(e) => handleChange('investmentAccount', /* eslint-disable-next-line @typescript-eslint/no-explicit-any */ e.target.value as any)} options={[{value:'Taxable',label:'Taxable Brokerage'},{value:'Traditional',label:'Traditional 401k/IRA'},{value:'Roth',label:'Roth IRA'}]} />
            <TerminalInput label="Exp. Return" suffix="%" value={inputs.expectedReturn} onChange={(e) => handleChange('expectedReturn', Number(e.target.value))} />
            <TerminalSelect label="Federal Bracket" value={inputs.marginalTaxRate} onChange={(e) => handleChange('marginalTaxRate', Number(e.target.value))} options={fedBrackets} />
            <TerminalSelect label="Filing Status" value={inputs.filingStatus} onChange={(e) => handleChange('filingStatus', /* eslint-disable-next-line @typescript-eslint/no-explicit-any */ e.target.value as any)} options={[{value:'Single',label:'Single'},{value:'MFJ',label:'Married Filing Jointly'}]} />
          </TerminalCard>
          <TerminalCard title="Personal Specs">
            <TerminalInput label="Your Age" value={inputs.age} onChange={(e) => handleChange('age', Number(e.target.value))} />
            <TerminalInput label="Extra Cash" prefix="$" value={inputs.extraCash} onChange={(e) => handleChange('extraCash', Number(e.target.value))} />
          </TerminalCard>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {stats.hasPMI && (
            <TerminalCard accentColor="red" title="PMI Alert">
              <div className="flex gap-4">
                <AlertTriangle className="text-terminal-red shrink-0" />
                <p className="text-sm">Effective rate is <span className="text-terminal-red font-bold">{formatPercent(stats.effectiveRateWithPMI)}</span>. You need <span className="text-terminal-red font-bold">{formatCurrency(stats.extraToEliminatePMI)}</span> to eliminate PMI.</p>
              </div>
            </TerminalCard>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <TerminalCard title="Tax Status" accentColor={stats.taxBenefitWarning ? 'yellow' : 'green'}>
                <div className="flex gap-2">
                  <Info size={16} className="shrink-0" />
                  <p className="text-xs">{stats.taxBenefitWarning ? `No tax benefit: Itemized deductions < Standard deduction of ${formatCurrency(getStandardDeduction(inputs.filingStatus))}.` : "Receiving tax benefit from mortgage interest."}</p>
                </div>
             </TerminalCard>
             <TerminalCard title="Compounding Callout">
                <p className="text-[10px] text-zinc-500 uppercase mb-2">Value of $1 at Age 65</p>
                <div className="flex justify-between">
                  <span className="text-xs">At Age {inputs.age}:</span>
                  <span className="text-terminal-green font-bold">${stats.compoundingUser.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs">At Age 45:</span>
                  <span className="text-zinc-400">${stats.compounding45.toFixed(2)}</span>
                </div>
             </TerminalCard>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <TerminalCard title="Payoff Early" accentColor="red">
                <p className="text-2xl font-bold">Yr {Math.floor(projections.payoffMonth/12)}</p>
                <p className="text-xs text-zinc-500 uppercase">Payoff Date</p>
                <p className="text-[10px] text-zinc-400 mt-2">Saved {projections.yearsSaved.toFixed(1)} years of payments</p>
             </TerminalCard>
             <TerminalCard title="Invest Instead" accentColor="green">
                <p className="text-2xl font-bold">{formatCurrency(projections.finalPortfolioValue)}</p>
                <p className="text-xs text-zinc-500 uppercase">Portfolio at 30y</p>
                <p className="text-[10px] text-zinc-400 mt-2">Inflation adj: {formatCurrency(projections.finalRealPortfolioValue)}</p>
             </TerminalCard>
          </div>

          <TerminalCard title="30-Year Projection">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="year" stroke="#71717a" />
                  <YAxis stroke="#71717a" tickFormatter={(val) => `$${val/1000}k`} />
                  <Tooltip formatter={(/* eslint-disable-next-line @typescript-eslint/no-explicit-any */ val: any) => formatCurrency(val)} contentStyle={{backgroundColor:'#000'}} />
                  <Legend />
                  <Area name="Portfolio" type="monotone" dataKey="investPortfolio" stroke="#00ff41" fill="#00ff41" fillOpacity={0.1} />
                  <Area name="Mortgage" type="monotone" dataKey="payoffBalance" stroke="#ff3131" fill="#ff3131" fillOpacity={0.1} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </TerminalCard>

          <TerminalCard title="Retirement Impact">
            <div className="flex items-center gap-4">
              <Scale className="text-terminal-yellow" />
              <div>
                <p className="text-sm">A paid-off home at retirement is equivalent to having an extra <span className="text-terminal-yellow font-bold">{formatCurrency((stats.monthlyPayment * 12) / 0.04)}</span> in your portfolio.</p>
              </div>
            </div>
          </TerminalCard>

          <TerminalCard accentColor="zinc" title="Behavioral Risk">
             <p className="text-[10px] text-zinc-500 italic">"Investment returns assume you stay invested through downturns. Investors who panic-sell in crashes historically earn 1-2% less than market averages."</p>
          </TerminalCard>
        </div>
      </div>
    </div>
  );
};
export default MortgageCalculator;
