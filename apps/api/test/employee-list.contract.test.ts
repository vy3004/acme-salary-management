import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import type { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

let app: FastifyInstance;

beforeAll(async () => {
  const { buildApp } = await import('../src/app');
  app = await buildApp();
  await app.ready();

  // Seed deterministic employees for search/sort/filter tests
  await prisma.employee.deleteMany({ where: { email: { contains: 'listtest@' } } });

  await prisma.employee.createMany({
    data: [
      { name: 'Jane Smith',   email: 'listtest@jane.com',   department: 'Engineering', country: 'VN', baseSalary: 50000, currency: 'VND' },
      { name: 'John Doe',     email: 'listtest@john.com',   department: 'Marketing',   country: 'US', baseSalary: 60000, currency: 'USD' },
      { name: 'Alice Wonder', email: 'listtest@alice.com',  department: 'Engineering', country: 'VN', baseSalary: 70000, currency: 'VND' }
    ]
  });
});

afterAll(async () => {
  await prisma.employee.deleteMany({ where: { email: { contains: 'listtest@' } } });
  await prisma.$disconnect();
  await app.close();
});

describe('GET /employees — contract', () => {
  it('returns 200 with paginated list shape', async () => {
    const res = await request(app.server).get('/employees?page=1&size=20');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
    expect(res.body).toHaveProperty('meta');
    expect(Array.isArray(res.body.data)).toBe(true);

    expect(res.body.meta).toMatchObject({
      page: expect.any(Number),
      size: expect.any(Number),
      total: expect.any(Number)
    });
  });

  it('paginates correctly (page 1 vs page 2)', async () => {
    const p1 = await request(app.server).get('/employees?page=1&size=5');
    const p2 = await request(app.server).get('/employees?page=2&size=5');

    expect(p1.status).toBe(200);
    expect(p2.status).toBe(200);

    const ids1 = p1.body.data.map((e: { id: string }) => e.id);
    const ids2 = p2.body.data.map((e: { id: string }) => e.id);

    // Two pages must not overlap
    const overlap = ids1.filter((id: string) => ids2.includes(id));
    expect(overlap).toHaveLength(0);
  });

  it('respects size parameter', async () => {
    const res = await request(app.server).get('/employees?page=1&size=3');

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeLessThanOrEqual(3);
    expect(res.body.meta.size).toBe(3);
  });

  it('sorts by name ascending', async () => {
    const res = await request(app.server).get('/employees?sortBy=name&sortOrder=asc');

    expect(res.status).toBe(200);

    const names: string[] = res.body.data.map((e: { name: string }) => e.name);
    for (let i = 1; i < names.length; i++) {
      expect(names[i]! >= names[i - 1]!).toBe(true);
    }
  });

  it('sorts by name descending', async () => {
    const res = await request(app.server).get('/employees?sortBy=name&sortOrder=desc');

    expect(res.status).toBe(200);

    const names: string[] = res.body.data.map((e: { name: string }) => e.name);
    for (let i = 1; i < names.length; i++) {
      expect(names[i]! <= names[i - 1]!).toBe(true);
    }
  });

  it('sorts by baseSalary ascending', async () => {
    const res = await request(app.server).get('/employees?sortBy=baseSalary&sortOrder=asc');

    expect(res.status).toBe(200);

    const salaries: number[] = res.body.data.map((e: { baseSalary: number }) => e.baseSalary);
    for (let i = 1; i < salaries.length; i++) {
      expect(salaries[i]! >= salaries[i - 1]!).toBe(true);
    }
  });

  it('filters by department', async () => {
    const res = await request(app.server).get('/employees?department=Engineering');

    expect(res.status).toBe(200);

    for (const emp of res.body.data) {
      expect(emp.department).toBe('Engineering');
    }
  });

  it('filters by department returns empty for non-existent', async () => {
    const res = await request(app.server).get('/employees?department=NonExistentDept');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(0);
    expect(res.body.meta.total).toBe(0);
  });

  it('searches by name', async () => {
    const res = await request(app.server).get('/employees?search=Jane');

    expect(res.status).toBe(200);

    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    for (const emp of res.body.data) {
      expect(emp.name.toLowerCase()).toContain('jane');
    }
  });

  it('returns 400 for invalid page', async () => {
    const res = await request(app.server).get('/employees?page=0&size=20');

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.details)).toBe(true);
  });

  it('returns 400 for invalid size', async () => {
    const res = await request(app.server).get('/employees?page=1&size=999');

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.details)).toBe(true);
  });

  it('returns 400 for invalid sortBy', async () => {
    const res = await request(app.server).get('/employees?sortBy=invalidField&sortOrder=asc');

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.details)).toBe(true);
  });

  it('each employee has required fields', async () => {
    const res = await request(app.server).get('/employees?page=1&size=20');

    expect(res.status).toBe(200);

    for (const emp of res.body.data) {
      expect(emp).toMatchObject({
        id: expect.any(String),
        name: expect.any(String),
        email: expect.any(String),
        department: expect.any(String),
        baseSalary: expect.any(Number),
        currency: expect.any(String)
      });
    }
  });
});
