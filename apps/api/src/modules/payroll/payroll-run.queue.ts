import { Queue, type ConnectionOptions } from 'bullmq';

export const PAYROLL_RUN_QUEUE_NAME = 'payroll-runs';
export const PAYROLL_RUN_PROCESS_JOB = 'process-payroll-run';

export interface PayrollRunQueue {
  enqueue(runId: string): Promise<void>;
}

export interface PayrollRunJobData {
  runId: string;
}

export class BullMqPayrollRunQueue implements PayrollRunQueue {
  constructor(private readonly queue: Queue<PayrollRunJobData>) {}

  async enqueue(runId: string): Promise<void> {
    await this.queue.add(
      PAYROLL_RUN_PROCESS_JOB,
      { runId },
      {
        attempts: 2,
        backoff: {
          type: 'exponential',
          delay: 1000
        },
        removeOnComplete: true,
        removeOnFail: false
      }
    );
  }

  async close(): Promise<void> {
    await this.queue.close();
  }
}

export function createBullMqPayrollRunQueue(connection: ConnectionOptions) {
  const queue = new Queue<PayrollRunJobData>(PAYROLL_RUN_QUEUE_NAME, {
    connection
  });

  return {
    queue,
    queueAdapter: new BullMqPayrollRunQueue(queue)
  };
}
