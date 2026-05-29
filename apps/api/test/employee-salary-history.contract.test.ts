import { describe, expect, it, beforeAll, afterAll } from 'vitest';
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

describe('GET /employees/:id/salary-history', () => {
  let employeeId: string;

  beforeAll(async () => {
    // Get first employee from list
    const res = await request(app.server).get('/employees?page=1&size=1');
    employeeId = res.body.data[0]?.id;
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
