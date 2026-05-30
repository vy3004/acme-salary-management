import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { FastifyInstance } from 'fastify';

let app: FastifyInstance;
let createdRunId = '';

beforeAll(async () => {
  const { buildApp } = await import('../src/app');
  app = await buildApp();
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

describe('Payroll run API — contract', () => {
  it('creates payroll run and returns queued status', async () => {
    const res = await request(app.server).post('/payroll-runs').send({
      periodMonth: 5,
      periodYear: 2030
    });

    expect(res.status).toBe(202);
    expect(res.body).toMatchObject({
      id: expect.any(String),
      status: 'queued',
      periodMonth: 5,
      periodYear: 2030
    });

    createdRunId = res.body.id;
  });

  it('creates payroll run and enqueues processing job', async () => {
    const res = await request(app.server).post('/payroll-runs').send({
      periodMonth: 5,
      periodYear: 2030
    });

    expect(res.status).toBe(202);
    expect(res.body.status).toBe('queued');
    expect((app as any).payrollTestQueueEnqueuedRunIds).toContain(res.body.id);
  });

  it('returns status by run id', async () => {
    expect(createdRunId).toBeTruthy();

    const res = await request(app.server).get(`/payroll-runs/${createdRunId}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: createdRunId,
      status: expect.any(String),
      periodMonth: 5,
      periodYear: 2030
    });
  });

  it('returns 400 for invalid payload', async () => {
    const res = await request(app.server).post('/payroll-runs').send({
      periodMonth: 13,
      periodYear: 1800
    });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('returns 404 for unknown run id', async () => {
    const res = await request(app.server).get('/payroll-runs/non-existent-run-id');

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });
});
