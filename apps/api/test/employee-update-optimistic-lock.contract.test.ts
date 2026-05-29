import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import type { FastifyInstance } from 'fastify';

let app: FastifyInstance;
let employeeId: string;
const prisma = new PrismaClient();

beforeAll(async () => {
  const { buildApp } = await import('../src/app');
  app = await buildApp();
  await app.ready();

  // Create a fresh employee with known version=1 for deterministic tests
  const created = await prisma.employee.create({
    data: {
      name: 'OCC Test User',
      email: `occ-test-${Date.now()}@acme.test`,
      department: 'Engineering',
      baseSalary: 1000,
      currency: 'USD'
    }
  });
  employeeId = created.id;
});

afterAll(async () => {
  await prisma.employee.deleteMany({ where: { id: employeeId } });
  await prisma.$disconnect();
  await app.close();
});

describe('PATCH /employees/:id with optimistic concurrency', () => {
  it('updates when expectedVersion matches', async () => {
    const first = await request(app.server)
      .patch(`/employees/${employeeId}`)
      .send({ department: 'Platform', expectedVersion: 1 });

    expect(first.status).toBe(200);
    expect(first.body.department).toBe('Platform');
    expect(first.body.version).toBe(2);
  });

  it('returns 409 when expectedVersion is stale', async () => {
    const stale = await request(app.server)
      .patch(`/employees/${employeeId}`)
      .send({ department: 'Security', expectedVersion: 1 });

    expect(stale.status).toBe(409);
    expect(stale.body.code).toBe('CONFLICT');
    expect(stale.body.latest).toBeTruthy();
    expect(stale.body.latest.version).toBe(2);
  });
});
