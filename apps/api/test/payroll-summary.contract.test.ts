import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

let app: FastifyInstance;
let runId: string;

beforeAll(async () => {
  const { buildApp } = await import('../src/app');
  app = await buildApp();
  await app.ready();

  await prisma.payrollRun.deleteMany({ where: { periodYear: 2099 } });

  const created = await prisma.payrollRun.create({
    data: {
      periodMonth: 8,
      periodYear: 2099,
      status: 'done'
    }
  });

  runId = created.id;
});

afterAll(async () => {
  await prisma.payrollRun.deleteMany({ where: { periodYear: 2099 } });
  await prisma.$disconnect();
  await app.close();
});

describe('Payroll summary API — contract', () => {
  it('returns totals by country and department for run', async () => {
    const res = await request(app.server).get(`/payroll-runs/${runId}/summary`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      runId,
      countries: [],
      departments: []
    });
  });

  it('returns 404 when run does not exist', async () => {
    const res = await request(app.server).get('/payroll-runs/non-existent-run-id/summary');

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });
});
