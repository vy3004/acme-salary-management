import { prisma } from '../../lib/prisma';
import { AppError } from '../../lib/error';
import type { PayrollRunQueue } from './payroll-run.queue';

export interface CreatePayrollRunInput {
  periodMonth: number;
  periodYear: number;
}

export async function createPayrollRun(
  input: CreatePayrollRunInput,
  queue: PayrollRunQueue
) {
  const run = await prisma.payrollRun.create({
    data: {
      periodMonth: input.periodMonth,
      periodYear: input.periodYear,
      status: 'queued'
    }
  });

  await queue.enqueue(run.id);
  return run;
}

export async function getPayrollRunById(id: string) {
  const run = await prisma.payrollRun.findUnique({ where: { id } });

  if (!run) {
    throw new AppError(404, 'NOT_FOUND', 'Payroll run not found');
  }

  return run;
}

export async function processPayrollRun(id: string, mode: 'success' | 'fail') {
  const run = await prisma.payrollRun.findUnique({ where: { id } });

  if (!run) {
    throw new AppError(404, 'NOT_FOUND', 'Payroll run not found');
  }

  if (run.status !== 'queued') {
    throw new AppError(400, 'VALIDATION_ERROR', 'Can only process a queued payroll run', [
      { path: 'id', message: `Expected status 'queued' but found '${run.status}'` }
    ]);
  }

  const updated = await prisma.payrollRun.update({
    where: { id },
    data: {
      status: mode === 'success' ? 'done' : 'failed'
    }
  });

  return updated;
}
