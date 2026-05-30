import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { FastifyInstance } from 'fastify';
import type { Worker, ConnectionOptions } from 'bullmq';
import { createRedisConnection } from '../src/lib/redis';
import { createBullMqPayrollRunQueue, type BullMqPayrollRunQueue } from '../src/modules/payroll/payroll-run.queue';
import { createPayrollRunWorker } from '../src/modules/payroll/payroll-run.worker';

let app: FastifyInstance;
let connection: ConnectionOptions;
let worker: Worker;
let queueAdapter: BullMqPayrollRunQueue;

async function waitForRunStatus(runId: string, terminal: string[], timeoutMs = 8000) {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    const fetched = await request(app.server).get(`/payroll-runs/${runId}`);
    expect(fetched.status).toBe(200);

    if (terminal.includes(fetched.body.status)) {
      return fetched.body.status as string;
    }

    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  throw new Error(`Timed out waiting for status in [${terminal.join(', ')}]`);
}

beforeAll(async () => {
  process.env.REDIS_URL = process.env.REDIS_URL ?? 'redis://127.0.0.1:6379';

  const { buildApp } = await import('../src/app');
  connection = createRedisConnection();

  const createdQueue = createBullMqPayrollRunQueue(connection);
  queueAdapter = createdQueue.queueAdapter;
  await createdQueue.queue.drain(true);

  worker = createPayrollRunWorker(connection);

  app = await buildApp({ payrollRunQueue: queueAdapter });
  await app.ready();
});

afterAll(async () => {
  await app.close();
  await worker.close();
  await queueAdapter.close();
});

describe('Payroll run queue worker lifecycle — contract', () => {
  it('transitions queued -> running -> done when worker processes run', async () => {
    const created = await request(app.server).post('/payroll-runs').send({
      periodMonth: 6,
      periodYear: 2030
    });

    expect(created.status).toBe(202);
    expect(created.body.status).toBe('queued');

    const finalStatus = await waitForRunStatus(created.body.id, ['done', 'failed']);

    expect(finalStatus).toBe('done');
  });

  it('transitions queued -> running -> failed when worker re-processes non-queued run', async () => {
    const created = await request(app.server).post('/payroll-runs').send({
      periodMonth: 7,
      periodYear: 2030
    });

    expect(created.status).toBe(202);
    expect(created.body.status).toBe('queued');

    const firstTerminalStatus = await waitForRunStatus(created.body.id, ['done', 'failed']);
    expect(firstTerminalStatus).toBe('done');

    await queueAdapter.enqueue(created.body.id);

    const secondTerminalStatus = await waitForRunStatus(created.body.id, ['failed']);
    expect(secondTerminalStatus).toBe('failed');
  });
});
