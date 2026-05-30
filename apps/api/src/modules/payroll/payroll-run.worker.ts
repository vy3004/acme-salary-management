import { Worker, type ConnectionOptions } from 'bullmq';
import {
  PAYROLL_RUN_PROCESS_JOB,
  PAYROLL_RUN_QUEUE_NAME,
  type PayrollRunJobData
} from './payroll-run.queue';
import { markPayrollRunDone, markPayrollRunFailed, markPayrollRunRunning } from './payroll-run.service';

export async function processPayrollRunJob(runId: string) {
  try {
    await markPayrollRunRunning(runId);
    await markPayrollRunDone(runId);
  } catch (error) {
    await markPayrollRunFailed(runId);
    throw error;
  }
}

export function createPayrollRunWorker(connection: ConnectionOptions) {
  return new Worker<PayrollRunJobData>(
    PAYROLL_RUN_QUEUE_NAME,
    async (job) => {
      if (job.name !== PAYROLL_RUN_PROCESS_JOB) {
        return;
      }

      await processPayrollRunJob(job.data.runId);
    },
    { connection }
  );
}
