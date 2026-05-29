import { PayrollInput, PayrollResult } from './types';

function calculateProgressiveTax(taxableIncome: number, brackets: PayrollInput['brackets']) {
  let tax = 0;

  for (const bracket of brackets) {
    if (taxableIncome <= bracket.min) continue;

    const upperBound = bracket.max ?? taxableIncome;
    const taxableSlice = Math.min(taxableIncome, upperBound) - bracket.min;

    if (taxableSlice > 0) {
      tax += taxableSlice * bracket.rate;
    }
  }

  return Math.round(tax);
}

export function calculatePayroll(input: PayrollInput): PayrollResult {
  const allowanceTotal = input.allowances.reduce((sum, item) => sum + item.amount, 0);
  const deductionTotal = input.deductions.reduce((sum, item) => sum + item.amount, 0);
  const gross = input.baseSalary + allowanceTotal;
  const taxableIncome = Math.max(gross - deductionTotal, 0);
  const taxTotal = calculateProgressiveTax(taxableIncome, input.brackets);
  const net = Math.round(gross - taxTotal - deductionTotal);

  return {
    countryCode: input.countryCode,
    gross,
    taxTotal,
    deductionTotal,
    net
  };
}
