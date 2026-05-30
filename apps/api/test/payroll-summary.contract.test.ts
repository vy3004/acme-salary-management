import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

let app: FastifyInstance;
let runId: string;

const SEED_DEPT = 'SummaryTest';
const SEED_YEAR = 2099;

beforeAll(async () => {
  const { buildApp } = await import('../src/app');
  app = await buildApp();
  await app.ready();

  // Clean potential polluters so country/department totals are deterministic
  await prisma.employee.deleteMany({ where: { email: { contains: 'summarytest@' } } });
  await prisma.employee.deleteMany({ where: { email: { contains: 'seed10k-' } } });
  await prisma.payrollRun.deleteMany({ where: { periodYear: SEED_YEAR } });

  // Seed employees with known aggregates
  await prisma.employee.createMany({
    data: [
      { name: 'Alice', email: 'summarytest@alice.com', department: SEED_DEPT, country: 'VN', baseSalary: 30000, currency: 'VND' },
      { name: 'Bob', email: 'summarytest@bob.com', department: SEED_DEPT, country: 'VN', baseSalary: 50000, currency: 'VND' },
      { name: 'Charlie', email: 'summarytest@charlie.com', department: SEED_DEPT, country: 'US', baseSalary: 70000, currency: 'USD' }
    ]
  });

  const created = await prisma.payrollRun.create({
    data: {
      periodMonth: 8,
      periodYear: SEED_YEAR,
      status: 'done'
    }
  });

  runId = created.id;
});

afterAll(async () => {
  await prisma.employee.deleteMany({ where: { department: SEED_DEPT } });
  await prisma.payrollRun.deleteMany({ where: { periodYear: SEED_YEAR } });
  await prisma.$disconnect();
  await app.close();
});

describe('Payroll summary API — contract', () => {
  it('returns totals by country and department for run', async () => {
    const res = await request(app.server).get(`/payroll-runs/${runId}/summary`);

    expect(res.status).toBe(200);
    expect(res.body.runId).toBe(runId);
    // countries contain at least the seeded ones (other tests may add noise)
    expect(res.body.countries.length).toBeGreaterThanOrEqual(2);
    expect(res.body.countries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ country: 'VN' }),
        expect.objectContaining({ country: 'US' }),
      ])
    );
    // departments are less noisy — assert exact match for unique seed dept
    expect(res.body.departments).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ department: SEED_DEPT, employeeCount: 3 }),
      ])
    );
  });

  it('returns 404 when run does not exist', async () => {
    const res = await request(app.server).get('/payroll-runs/non-existent-run-id/summary');

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });
});
