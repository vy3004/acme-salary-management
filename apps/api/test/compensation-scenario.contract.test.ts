import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import type { FastifyInstance } from 'fastify';

const prisma = new PrismaClient();
let app: FastifyInstance;

beforeAll(async () => {
  const { buildApp } = await import('../src/app');
  app = await buildApp();
  await app.ready();
});

afterAll(async () => {
  await prisma.$disconnect();
  await app.close();
});

describe('POST /compensation/scenario — contract', () => {
  it('returns projected payroll impact for department+country scope', async () => {
    const beforeCount = await prisma.employee.count();

    const res = await request(app.server).post('/compensation/scenario').send({
      department: 'Engineering',
      country: 'VN',
      increasePercent: 10
    });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      scopeTotal: expect.any(Number),
      projectedScopeTotal: expect.any(Number),
      globalTotal: expect.any(Number),
      impactPercent: expect.any(Number)
    });
    expect(res.body.projectedScopeTotal).toBeGreaterThanOrEqual(res.body.scopeTotal);
    expect(res.body.globalTotal).toBeGreaterThanOrEqual(res.body.scopeTotal);

    const afterCount = await prisma.employee.count();
    expect(afterCount).toBe(beforeCount);
  });

  it('returns 400 when neither department nor country is provided', async () => {
    const res = await request(app.server).post('/compensation/scenario').send({
      increasePercent: 10
    });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });
});
