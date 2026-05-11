export interface MortgageInputs {
  mortgageBalance: number;
  interestRate: number;
  remainingTerm: number;
  purchasePrice: number;
  currentValue: number;
  pmiRate: number;
  age: number;
  yearsToRetirement: number;
  extraCash: number;
  investmentAccount: 'Taxable' | 'Traditional' | 'Roth';
  expectedReturn: number;
  inflationRate: number;
  filingStatus: 'Single' | 'MFJ';
  marginalTaxRate: number;
  stateTaxRate: number;
  otherDeductions: number;
}

export interface AmortizationRow {
  month: number;
  balance: number;
  interest: number;
  principal: number;
  pmi: number;
  totalPayment: number;
}

export const calculateMonthlyPayment = (principal: number, annualRate: number, termYears: number) => {
  const r = annualRate / 100 / 12;
  const n = termYears * 12;
  if (r === 0) return principal / n;
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
};

export const getStandardDeduction = (status: 'Single' | 'MFJ') => {
  return status === 'Single' ? 15750 : 31500;
};

export const calculateMortgageStats = (inputs: MortgageInputs) => {
  const {
    mortgageBalance,
    interestRate,
    remainingTerm,
    currentValue,
    pmiRate,
    marginalTaxRate,
    otherDeductions,
    filingStatus,
    inflationRate,
    age,
    investmentAccount,
    expectedReturn
  } = inputs;

  const monthlyPayment = calculateMonthlyPayment(mortgageBalance, interestRate, remainingTerm);
  const annualInterest = mortgageBalance * (interestRate / 100);

  const standardDeduction = getStandardDeduction(filingStatus);
  const totalItemized = annualInterest + otherDeductions;
  const excessDeduction = Math.max(0, totalItemized - standardDeduction);
  const taxSavings = excessDeduction * (marginalTaxRate / 100);
  const trueAfterTaxInterest = annualInterest - taxSavings;
  const afterTaxRate = (trueAfterTaxInterest / mortgageBalance) * 100;
  const taxBenefitWarning = excessDeduction === 0;

  const ltv = (mortgageBalance / currentValue) * 100;
  const hasPMI = ltv > 80;
  const annualPMI = hasPMI ? mortgageBalance * (pmiRate / 100) : 0;
  const effectiveRateWithPMI = afterTaxRate + (hasPMI ? pmiRate : 0);

  const targetBalance = currentValue * 0.8;
  const extraToEliminatePMI = Math.max(0, mortgageBalance - targetBalance);

  let adjustedReturn = expectedReturn;
  if (investmentAccount === 'Taxable') {
    adjustedReturn -= 0.7;
  }

  const realAfterTaxMortgageRate = (((1 + afterTaxRate / 100) / (1 + inflationRate / 100)) - 1) * 100;
  const ageFactor = Math.floor((age - 35) / 5) * 0.5;
  const greenThreshold = 3.5 - ageFactor;
  const redThreshold = 5.5 - ageFactor;

  let zone: "Green" | "Gray" | "Red";
  let zoneLabel: string;
  if (realAfterTaxMortgageRate < greenThreshold) {
    zone = 'Green';
    zoneLabel = "Invest aggressively — your mortgage is nearly free in real terms";
  } else if (realAfterTaxMortgageRate > redThreshold) {
    zone = 'Red';
    zoneLabel = "Strong case for accelerating mortgage payoff";
  } else {
    zone = 'Gray';
    zoneLabel = "Nuanced — personal factors dominate";
  }

  let splitInvest = 80;
  let splitMortgage = 20;
  if (age >= 40 && age < 50) {
    splitInvest = 60;
    splitMortgage = 40;
  } else if (age >= 50) {
    splitInvest = 40;
    splitMortgage = 60;
  }
  if (inputs.yearsToRetirement <= 10) {
    splitInvest = 20;
    splitMortgage = 80;
  }

  return {
    monthlyPayment,
    annualInterest,
    afterTaxRate,
    realRate: (((1 + interestRate / 100) / (1 + inflationRate / 100)) - 1) * 100,
    realAfterTaxMortgageRate,
    taxBenefitWarning,
    ltv,
    hasPMI,
    annualPMI,
    effectiveRateWithPMI,
    extraToEliminatePMI,
    zone,
    zoneLabel,
    splitInvest,
    splitMortgage,
    adjustedReturn
  };
};

export const runProjections = (inputs: MortgageInputs) => {
  const stats = calculateMortgageStats(inputs);
  const months = 30 * 12;
  const monthlyRate = inputs.interestRate / 100 / 12;
  const monthlyReturn = stats.adjustedReturn / 100 / 12;
  const monthlyInflation = inputs.inflationRate / 100 / 12;

  let balanceA = inputs.mortgageBalance;
  const scheduleA = [];
  let totalInterestA = 0;
  let payoffMonth = months;

  for (let m = 1; m <= months; m++) {
    const interest = balanceA * monthlyRate;
    const principal = Math.min(balanceA, stats.monthlyPayment - interest + inputs.extraCash);
    balanceA -= principal;
    totalInterestA += interest;

    scheduleA.push({
      month: m,
      balance: balanceA,
      interest: interest,
      principal: principal,
      totalInterest: totalInterestA
    });

    if (balanceA <= 0 && payoffMonth === months) {
      payoffMonth = m;
    }
  }

  let portfolioB = 0;
  const scheduleB = [];
  for (let m = 1; m <= months; m++) {
    portfolioB = (portfolioB + inputs.extraCash) * (1 + monthlyReturn);
    const inflationAdjusted = portfolioB / Math.pow(1 + monthlyInflation, m);
    scheduleB.push({
      month: m,
      value: portfolioB,
      realValue: inflationAdjusted
    });
  }

  let crossoverMonth = -1;
  let balanceC = inputs.mortgageBalance;
  for (let m = 1; m <= months; m++) {
    const interest = balanceC * monthlyRate;
    const principal = Math.min(balanceC, stats.monthlyPayment - interest);
    balanceC -= principal;
    if (scheduleB[m-1]?.value > balanceC && crossoverMonth === -1) {
      crossoverMonth = m;
    }
  }

  return {
    scheduleA,
    scheduleB,
    payoffMonth,
    yearsSaved: (inputs.remainingTerm * 12 - payoffMonth) / 12,
    finalPortfolioValue: portfolioB,
    finalRealPortfolioValue: scheduleB[months - 1].realValue,
    crossoverMonth
  };
};
