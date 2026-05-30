import { prisma } from '../../lib/prisma';
import { AppError } from '../../lib/error';

export interface PayrollSummary {
  runId: string;
  countries: Array<{ country: string; totalBaseSalary: number; employeeCount: number }>;
  departments: Array<{ department: string; totalBaseSalary: number; employeeCount: number }>;
}

export async function getPayrollRunSummary(runId: string): Promise<PayrollSummary> {
  const run = await prisma.payrollRun.findUnique({ where: { id: runId } });

  if (!run) {
    throw new AppError(404, 'NOT_FOUND', 'Payroll run not found');
  }

  const [countries, departments] = await Promise.all([
    prisma.employee.groupBy({
      by: ['country'],
      _sum: { baseSalary: true },
      _count: { id: true }
    }),
    prisma.employee.groupBy({
      by: ['department'],
      _sum: { baseSalary: true },
      _count: { id: true }
    })
  ]);

  return {
    runId,
    countries: countries.map((c) => ({
      country: c.country,
      totalBaseSalary: c._sum.baseSalary ?? 0,
      employeeCount: c._count.id
    })),
    departments: departments.map((d) => ({
      department: d.department,
      totalBaseSalary: d._sum.baseSalary ?? 0,
      employeeCount: d._count.id
    }))
  };
}
