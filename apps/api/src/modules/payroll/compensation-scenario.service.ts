import { prisma } from '../../lib/prisma';

export interface CompensationScenarioInput {
  department?: string;
  country?: string;
  increasePercent: number;
}

export interface CompensationScenarioResult {
  scopeTotal: number;
  projectedScopeTotal: number;
  globalTotal: number;
  impactPercent: number;
}

export async function calculateCompensationScenario(
  input: CompensationScenarioInput
): Promise<CompensationScenarioResult> {
  const where = {
    ...(input.department ? { department: input.department } : {}),
    ...(input.country ? { country: input.country } : {})
  };

  const [scopeAgg, globalAgg] = await Promise.all([
    prisma.employee.aggregate({
      where,
      _sum: {
        baseSalary: true
      }
    }),
    prisma.employee.aggregate({
      _sum: {
        baseSalary: true
      }
    })
  ]);

  const scopeTotal = scopeAgg._sum.baseSalary ?? 0;
  const globalTotal = globalAgg._sum.baseSalary ?? 0;
  const projectedScopeTotal = Math.round(scopeTotal * (1 + input.increasePercent / 100));
  const impactAmount = projectedScopeTotal - scopeTotal;
  const impactPercent = globalTotal > 0 ? Number(((impactAmount / globalTotal) * 100).toFixed(2)) : 0;

  return {
    scopeTotal,
    projectedScopeTotal,
    globalTotal,
    impactPercent
  };
}
