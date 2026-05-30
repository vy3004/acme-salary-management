import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import type { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
let app: FastifyInstance;

const BENCH_TAG = 'perfsmoke';
const NUM_SAMPLE = 10;

beforeAll(async () => {
  const { buildApp } = await import('../src/app');
  app = await buildApp();
  await app.ready();

  // Seed enough rows for meaningful perf measurement
  await prisma.employee.deleteMany({ where: { email: { contains: BENCH_TAG } } });

  const rows = Array.from({ length: 100 }, (_, i) => ({
    name: `PerfUser ${i}`,
    email: `perfsmoke-${i}@test.com`,
    department: i % 2 === 0 ? 'Engineering' : 'Marketing',
    country: i % 3 === 0 ? 'VN' : 'US',
    baseSalary: 30000 + i * 1000,
    currency: i % 3 === 0 ? 'VND' : 'USD'
  }));

  await prisma.employee.createMany({ data: rows });
});

afterAll(async () => {
  await prisma.employee.deleteMany({ where: { email: { contains: BENCH_TAG } } });
  await prisma.$disconnect();
  await app.close();
});

describe('Performance smoke — employee list', () => {
  it('returns under 200ms p95 for 10 samples', async () => {
    const samples: number[] = [];

    for (let i = 0; i < NUM_SAMPLE; i++) {
      const start = Date.now();
      const res = await request(app.server).get('/employees?page=1&size=20');
      const elapsed = Date.now() - start;

      expect(res.status).toBe(200);
      samples.push(elapsed);
    }

    samples.sort((a, b) => a - b);
    const p95Index = Math.ceil(NUM_SAMPLE * 0.95) - 1;
    const p95 = samples[p95Index]!;

    expect(p95).toBeLessThan(200);
  });
});
