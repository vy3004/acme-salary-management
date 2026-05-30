import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { FastifyInstance } from 'fastify';

let app: FastifyInstance;

async function waitForRunStatus(runId: string, terminal: string[], timeoutMs = 4000) {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    const fetched = await request(app.server).get(`/payroll-runs/${runId}`);
    expect(fetched.status).toBe(200);

    if (terminal.includes(fetched.body.status)) {
      return fetched.body.status as string;
    }

    await new Promise((resolve) => setTimeout(resolve, 150));
  }

  throw new Error(`Timed out waiting for status in [${terminal.join(', ')}]`);
}

beforeAll(async () => {
  const { buildApp } = await import('../src/app');
  app = await buildApp();
  await app.ready();
});

afterAll(async () => {
  await app.close();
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

  it('transitions queued -> running -> failed when worker fails processing', async () => {
    const created = await request(app.server).post('/payroll-runs').send({
      periodMonth: 7,
      periodYear: 2030
    });

    expect(created.status).toBe(202);
    expect(created.body.status).toBe('queued');

    const finalStatus = await waitForRunStatus(created.body.id, ['done', 'failed']);

    expect(finalStatus).toBe('failed');
  });
});
