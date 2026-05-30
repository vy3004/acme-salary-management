import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import type { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

let app: FastifyInstance;
let employeeId: string;

beforeAll(async () => {
  const { buildApp } = await import('../src/app');
  app = await buildApp();
  await app.ready();

  // Seed a known employee for deterministic tests
  await prisma.employee.deleteMany({ where: { email: 'salaryhist@test.com' } });

  const emp = await prisma.employee.create({
    data: {
      name: 'Salary Hist User',
      email: 'salaryhist@test.com',
      department: 'Engineering',
      country: 'VN',
      baseSalary: 40000,
      currency: 'VND'
    }
  });

  employeeId = emp.id;

  // Create salary history records for the seeded employee
  await prisma.employeeSalaryHistory.deleteMany({ where: { employeeId } });

  await prisma.employeeSalaryHistory.createMany({
    data: [
      {
        employeeId,
        baseSalary: 30000,
        currency: 'VND',
        effectiveFrom: new Date('2023-01-01'),
        effectiveTo: new Date('2024-12-31'),
        changeReason: 'Initial'
      },
      {
        employeeId,
        baseSalary: 40000,
        currency: 'VND',
        effectiveFrom: new Date('2025-01-01'),
        effectiveTo: null,
        changeReason: 'Raise'
      }
    ]
  });
});

afterAll(async () => {
  await prisma.employee.deleteMany({ where: { email: 'salaryhist@test.com' } });
  await prisma.$disconnect();
  await app.close();
});

describe('GET /employees/:id/salary-history', () => {
  beforeAll(async () => {
    // Create salary history records for the seeded employee
    await prisma.employeeSalaryHistory.deleteMany({ where: { employeeId } });

    await prisma.employeeSalaryHistory.createMany({
      data: [
        {
          employeeId,
          baseSalary: 30000,
          currency: 'VND',
          effectiveFrom: new Date('2023-01-01'),
          effectiveTo: new Date('2024-12-31'),
          changeReason: 'Initial'
        },
        {
          employeeId,
          baseSalary: 40000,
          currency: 'VND',
          effectiveFrom: new Date('2025-01-01'),
          effectiveTo: null,
          changeReason: 'Raise'
        }
      ]
    });
  });

  it('returns salary history list with required fields', async () => {
    const res = await request(app.server).get(
      `/employees/${employeeId}/salary-history`
    );

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);

    for (const record of res.body) {
      expect(record).toMatchObject({
        id: expect.any(String),
        employeeId: employeeId,
        baseSalary: expect.any(Number),
        currency: expect.any(String),
        effectiveFrom: expect.any(String),
        createdAt: expect.any(String)
      });
    }
  });

  it('returns records ordered by effectiveFrom descending', async () => {
    const res = await request(app.server).get(
      `/employees/${employeeId}/salary-history`
    );

    expect(res.status).toBe(200);

    const dates = res.body.map(
      (r: { effectiveFrom: string }) => r.effectiveFrom
    );
    for (let i = 1; i < dates.length; i++) {
      expect(new Date(dates[i]!) <= new Date(dates[i - 1]!)).toBe(true);
    }
  });

  it('returns current salary via query param', async () => {
    const res = await request(app.server).get(
      `/employees/${employeeId}/salary-history?current=true`
    );

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      baseSalary: expect.any(Number),
      currency: expect.any(String)
    });
    expect(res.body.effectiveTo).toBeNull();
  });

  it('returns 400 for non-existent employee ID', async () => {
    const res = await request(app.server).get(
      '/employees/non-existent-id/salary-history'
    );

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('returns salary at a specific date', async () => {
    const res = await request(app.server).get(
      `/employees/${employeeId}/salary-history?at=2099-01-01`
    );

    expect(res.status).toBe(200);
    expect(res.body.baseSalary).toBeGreaterThan(0);
  });
});
