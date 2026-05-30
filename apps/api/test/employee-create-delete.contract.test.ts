import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import type { FastifyInstance } from 'fastify';

const prisma = new PrismaClient();

let app: FastifyInstance;
const cleanupEmails: string[] = [];

beforeAll(async () => {
  const { buildApp } = await import('../src/app');
  app = await buildApp();
  await app.ready();
});

afterAll(async () => {
  if (cleanupEmails.length > 0) {
    await prisma.employee.deleteMany({
      where: { email: { in: cleanupEmails } }
    });
  }

  await prisma.$disconnect();
  await app.close();
});

describe('POST /employees — create employee', () => {
  it('returns 201 and created employee for valid payload', async () => {
    const email = `create.${Date.now()}@acme.test`;
    cleanupEmails.push(email);

    const res = await request(app.server)
      .post('/employees')
      .send({
        name: 'Alice',
        email,
        department: 'Engineering',
        baseSalary: 2000,
        currency: 'USD'
      })
      .set('content-type', 'application/json');

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      name: 'Alice',
      email,
      department: 'Engineering',
      baseSalary: 2000,
      currency: 'USD'
    });
    expect(res.body.id).toBeDefined();
    expect(res.body.version).toBe(1);
  });

  it('returns 409 when email already exists', async () => {
    const email = `create.dup.${Date.now()}@acme.test`;
    cleanupEmails.push(email);

    await prisma.employee.create({
      data: {
        name: 'Original',
        email,
        department: 'HR',
        baseSalary: 1500,
        currency: 'USD'
      }
    });

    const res = await request(app.server)
      .post('/employees')
      .send({
        name: 'Duplicate',
        email,
        department: 'Engineering',
        baseSalary: 2000,
        currency: 'USD'
      })
      .set('content-type', 'application/json');

    expect(res.status).toBe(409);
    expect(res.body.code).toBe('CONFLICT');
  });

  it('returns 400 for invalid payload', async () => {
    const res = await request(app.server)
      .post('/employees')
      .send({ name: '' })
      .set('content-type', 'application/json');

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });
});

describe('DELETE /employees/:employeeId — delete employee', () => {
  it('returns 204 and deletes the employee', async () => {
    const created = await prisma.employee.create({
      data: {
        name: 'To Delete',
        email: `delete.${Date.now()}@acme.test`,
        department: 'Operations',
        baseSalary: 1800,
        currency: 'USD'
      }
    });

    const res = await request(app.server)
      .delete(`/employees/${created.id}`);

    expect(res.status).toBe(204);

    const found = await prisma.employee.findUnique({ where: { id: created.id } });
    expect(found).toBeNull();
  });

  it('returns 404 for non-existent employee', async () => {
    const res = await request(app.server)
      .delete('/employees/non-existent-id');

    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });
});
