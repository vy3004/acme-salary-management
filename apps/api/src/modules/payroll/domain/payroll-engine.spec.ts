import { describe, expect, it } from 'vitest';
import { calculatePayroll } from './payroll-engine';

describe('calculatePayroll', () => {
  it('applies VN progressive tax and deductions', () => {
    const result = calculatePayroll({
      countryCode: 'VN',
      baseSalary: 50_000_000,
      allowances: [{ code: 'MEAL', amount: 1_000_000 }],
      deductions: [{ code: 'INSURANCE', amount: 2_500_000 }],
      brackets: [
        { min: 0, max: 5_000_000, rate: 0.05 },
        { min: 5_000_000, max: 10_000_000, rate: 0.1 },
        { min: 10_000_000, max: null, rate: 0.2 }
      ]
    });

    expect(result.gross).toBe(51_000_000);
    expect(result.taxTotal).toBeGreaterThan(0);
    expect(result.net).toBe(result.gross - result.taxTotal - result.deductionTotal);
  });

  it('applies IN progressive tax with deterministic rounding', () => {
    const result = calculatePayroll({
      countryCode: 'IN',
      baseSalary: 200_000,
      allowances: [{ code: 'HRA', amount: 20_000 }],
      deductions: [{ code: 'PF', amount: 12_000 }],
      brackets: [
        { min: 0, max: 25_000, rate: 0.05 },
        { min: 25_000, max: 100_000, rate: 0.1 },
        { min: 100_000, max: null, rate: 0.2 }
      ]
    });

    expect(result.countryCode).toBe('IN');
    expect(Number.isInteger(result.net)).toBe(true);
    expect(result.net).toBe(result.gross - result.taxTotal - result.deductionTotal);
  });
});
