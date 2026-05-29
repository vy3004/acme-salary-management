import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { FastifyInstance } from 'fastify';

let app: FastifyInstance;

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

    const processRes = await request(app.server)
      .post(`/payroll-runs/${created.body.id}/process`)
      .send({ mode: 'success' });

    expect(processRes.status).toBe(200);
    expect(processRes.body).toMatchObject({
      id: created.body.id,
      status: 'done'
    });

    const fetched = await request(app.server).get(`/payroll-runs/${created.body.id}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.status).toBe('done');
  });

  it('transitions queued -> running -> failed when worker fails processing', async () => {
    const created = await request(app.server).post('/payroll-runs').send({
      periodMonth: 7,
      periodYear: 2030
    });

    expect(created.status).toBe(202);
    expect(created.body.status).toBe('queued');

    const processRes = await request(app.server)
      .post(`/payroll-runs/${created.body.id}/process`)
      .send({ mode: 'fail' });

    expect(processRes.status).toBe(200);
    expect(processRes.body).toMatchObject({
      id: created.body.id,
      status: 'failed'
    });

    const fetched = await request(app.server).get(`/payroll-runs/${created.body.id}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.status).toBe('failed');
  });
});
