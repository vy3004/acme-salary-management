import { prisma } from '../../lib/prisma';
import { AppError } from '../../lib/error';

export interface CreatePayrollRunInput {
  periodMonth: number;
  periodYear: number;
}

export async function createPayrollRun(input: CreatePayrollRunInput) {
  return prisma.payrollRun.create({
    data: {
      periodMonth: input.periodMonth,
      periodYear: input.periodYear,
      status: 'queued'
    }
  });
}

export async function getPayrollRunById(id: string) {
  const run = await prisma.payrollRun.findUnique({ where: { id } });

  if (!run) {
    throw new AppError(404, 'NOT_FOUND', 'Payroll run not found');
  }

  return run;
}
