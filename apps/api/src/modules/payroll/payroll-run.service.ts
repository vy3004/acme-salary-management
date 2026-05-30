import { prisma } from '../../lib/prisma';
import { AppError } from '../../lib/error';
import type { PayrollRunQueue } from './payroll-run.queue';

export interface CreatePayrollRunInput {
  periodMonth: number;
  periodYear: number;
}

export async function createPayrollRun(input: CreatePayrollRunInput, queue: PayrollRunQueue) {
  const run = await prisma.payrollRun.create({
    data: {
      periodMonth: input.periodMonth,
      periodYear: input.periodYear,
      status: 'queued'
    }
  });

  try {
    await queue.enqueue(run.id);
  } catch (error) {
    await prisma.payrollRun.update({
      where: { id: run.id },
      data: { status: 'failed' }
    });

    throw error;
  }

  return run;
}

export async function getPayrollRunById(id: string) {
  const run = await prisma.payrollRun.findUnique({ where: { id } });

  if (!run) {
    throw new AppError(404, 'NOT_FOUND', 'Payroll run not found');
  }

  return run;
}

export async function markPayrollRunRunning(id: string) {
  const claimed = await prisma.payrollRun.updateMany({
    where: { id, status: 'queued' },
    data: { status: 'running' }
  });

  if (claimed.count === 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Can only process a queued payroll run', [
      { path: 'id', message: "Expected status 'queued' before processing" }
    ]);
  }
}

export async function markPayrollRunDone(id: string) {
  await prisma.payrollRun.update({
    where: { id },
    data: { status: 'done' }
  });
}

export async function markPayrollRunFailed(id: string) {
  await prisma.payrollRun.updateMany({
    where: { id },
    data: { status: 'failed' }
  });
}
