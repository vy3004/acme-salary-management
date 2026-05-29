export type Bracket = {
  min: number;
  max: number | null;
  rate: number;
};

export type MoneyLine = {
  code: string;
  amount: number;
};

export type PayrollInput = {
  countryCode: 'VN' | 'IN';
  baseSalary: number;
  allowances: MoneyLine[];
  deductions: MoneyLine[];
  brackets: Bracket[];
};

export type PayrollResult = {
  countryCode: 'VN' | 'IN';
  gross: number;
  taxTotal: number;
  deductionTotal: number;
  net: number;
};
