export interface MarginInputs {
  portfolioValue: number;
  costBasis: number;
  composition: {
    indexFunds: number;
    stocks: number;
    bonds: number;
  };
  expectedReturn: number;
  dividendYield: number;
  loanType: 'Margin' | 'SBLOC' | 'Lombard';
  broker: 'IBKR' | 'Fidelity' | 'Schwab' | 'Morgan Stanley' | 'Other';
  desiredLTV: number;
  sofrRate: number;
  manualSpread: number;
  filingStatus: 'Single' | 'MFJ';
  marginalTaxRate: number;
  stateTaxRate: number;
  magi: number;
  loanUse: 'Investment' | 'Living' | 'Mixed';
  mixedInvestmentPercent: number;
  maintenanceMargin: number;
  estateFilingStatus: 'Single' | 'Married';
  estateExemption: number;
}

export const getBrokerSpread = (broker: string, loanAmount: number): number => {
  switch (broker) {
    case 'IBKR':
      if (loanAmount < 100000) return 1.50;
      if (loanAmount < 1000000) return 1.00;
      if (loanAmount < 3000000) return 0.50;
      return 0.375;
    case 'Fidelity':
      if (loanAmount < 25000) return 4.50;
      if (loanAmount < 250000) return 3.50;
      if (loanAmount < 1000000) return 2.00;
      return 1.00;
    case 'Schwab':
      if (loanAmount < 250000) return 3.75;
      if (loanAmount < 1000000) return 2.75;
      return 2.25;
    case 'Morgan Stanley':
      if (loanAmount < 1000000) return 3.00;
      if (loanAmount < 5000000) return 2.25;
      return 1.50;
    default:
      return 0;
  }
};

export const calculateMarginStats = (inputs: MarginInputs) => {
  const loanAmount = (inputs.portfolioValue * inputs.desiredLTV) / 100;
  const spread = inputs.broker === 'Other' ? inputs.manualSpread : getBrokerSpread(inputs.broker, loanAmount);
  const grossRate = inputs.sofrRate + spread;

  // Maintenance Margin by composition
  // Index: 25%, Stocks: 30%, Bonds: 15%
  const blendedMaintenance = (
    (inputs.composition.indexFunds * 25) +
    (inputs.composition.stocks * 30) +
    (inputs.composition.bonds * 15)
  ) / 100;

  const maintenanceMarginToUse = inputs.maintenanceMargin || blendedMaintenance;
  const triggerValue = loanAmount / (1 - maintenanceMarginToUse / 100);
  const crashToTrigger = ((inputs.portfolioValue - triggerValue) / inputs.portfolioValue) * 100;

  const niitRate = (inputs.filingStatus === 'Single' && inputs.magi > 200000) || (inputs.filingStatus === 'MFJ' && inputs.magi > 250000) ? 3.8 : 0;
  let federalLTCG = 15;
  if (inputs.magi > 500000) federalLTCG = 20;

  const totalTaxRate = (federalLTCG + niitRate + inputs.stateTaxRate) / 100;
  const taxOnSelling = (inputs.portfolioValue - inputs.costBasis) * totalTaxRate;

  const grossInterest = loanAmount * (grossRate / 100);
  const portfolioDividends = inputs.portfolioValue * (inputs.dividendYield / 100);

  let deductibleInterest = 0;
  if (inputs.loanUse === 'Investment') {
    deductibleInterest = Math.min(grossInterest, portfolioDividends);
  } else if (inputs.loanUse === 'Mixed') {
    deductibleInterest = Math.min(grossInterest * (inputs.mixedInvestmentPercent / 100), portfolioDividends);
  }

  const afterTaxInterest = grossInterest - (deductibleInterest * (inputs.marginalTaxRate / 100));
  const afterTaxRate = (afterTaxInterest / loanAmount) * 100;
  const netSpread = inputs.expectedReturn - afterTaxRate;

  return {
    loanAmount, spread, grossRate, triggerValue, crashToTrigger, taxOnSelling,
    grossInterest, portfolioDividends, afterTaxInterest, afterTaxRate,
    netAnnualCost: grossInterest - portfolioDividends,
    breakEvenYears: taxOnSelling / Math.max(1, grossInterest - portfolioDividends),
    netSpread,
    verdict: netSpread > 2 ? 'Adds Value' : netSpread < 0 ? 'Destroys Value' : 'Borderline',
    safetyVerdict: crashToTrigger > 70 ? 'Conservative — Very Safe' : crashToTrigger < 50 ? 'Overleveraged' : 'Moderate — Monitor',
    totalTaxRate,
    blendedMaintenance
  };
};

export const runCrashTests = (portfolioValue: number, triggerValue: number) => {
  return [
    { name: 'COVID 2020', drop: 34 },
    { name: 'GFC 2008-09', drop: 57 },
    { name: 'Dot-com 2000-02', drop: 49 },
    { name: 'NASDAQ Dot-com', drop: 77 },
    { name: 'Black Monday', drop: 22.6 }
  ].map(s => ({
    ...s,
    troughValue: portfolioValue * (1 - s.drop / 100),
    survived: (portfolioValue * (1 - s.drop / 100)) > triggerValue
  }));
};

export const runBBDProjections = (inputs: MarginInputs, years: number = 30) => {
  const stats = calculateMarginStats(inputs);
  const data = [];
  let bbdPortfolio = inputs.portfolioValue;
  let bbdLoanNoPay = stats.loanAmount;
  const bbdLoanWithPay = stats.loanAmount;
  let sellPortfolio = inputs.portfolioValue - stats.taxOnSelling;

  for (let y = 0; y <= years; y++) {
    data.push({
      year: y,
      bbdNetValue: bbdPortfolio - bbdLoanWithPay,
      sellValue: sellPortfolio,
      loanNoPay: bbdLoanNoPay,
      loanWithPay: bbdLoanWithPay,
      portfolioValue: bbdPortfolio
    });
    bbdPortfolio *= (1 + inputs.expectedReturn / 100);
    sellPortfolio *= (1 + inputs.expectedReturn / 100);
    bbdLoanNoPay *= (1 + stats.grossRate / 100);
    // bbdLoanWithPay stays flat if interest is paid
  }

  const unrealizedGainEliminated = bbdPortfolio - inputs.costBasis;
  const taxPermanentlyEliminated = unrealizedGainEliminated * stats.totalTaxRate;

  return {
    data,
    taxPermanentlyEliminated,
    projectedPortfolio: bbdPortfolio
  };
};
