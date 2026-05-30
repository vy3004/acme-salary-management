export const PAYROLL_RUN_QUEUE_NAME = 'payroll-runs';
export const PAYROLL_RUN_PROCESS_JOB = 'process-payroll-run';

export interface PayrollRunQueue {
  enqueue(runId: string): Promise<void>;
}
