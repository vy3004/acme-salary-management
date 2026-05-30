import type { PayrollRunQueue } from '../../src/modules/payroll/payroll-run.queue';

export class InMemoryPayrollRunQueue implements PayrollRunQueue {
  public readonly enqueuedRunIds: string[] = [];

  async enqueue(runId: string): Promise<void> {
    this.enqueuedRunIds.push(runId);
  }
}
