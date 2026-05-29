import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import type { FastifyInstance } from 'fastify';

const prisma = new PrismaClient();

let app: FastifyInstance;
const runId = Date.now();
const cleanupEmails: string[] = [];

function buildCsv(rows: string[][]) {
  const header = 'name,email,department,baseSalary,currency';
  const body = rows.map((row) => row.join(',')).join('\n');
  return `${header}\n${body}`;
}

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

describe('POST /employees/import — contract', () => {
  it('returns 400 with row-level validation details for invalid csv rows', async () => {
    const csv = buildCsv([
      ['', 'invalid-email', 'Engineering', 'not-number', 'USD']
    ]);

    const res = await request(app.server)
      .post('/employees/import')
      .set('content-type', 'text/csv')
      .send(csv);

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.details)).toBe(true);
    expect(res.body.details.length).toBeGreaterThan(0);
  });

  it('returns 201 and import summary for valid csv', async () => {
    const firstEmail = `import.${runId}.alice@acme.test`;
    const secondEmail = `import.${runId}.bob@acme.test`;

    cleanupEmails.push(firstEmail, secondEmail);

    const csv = buildCsv([
      ['Import Alice', firstEmail, 'Engineering', '2100', 'USD'],
      ['Import Bob', secondEmail, 'HR', '1900', 'USD']
    ]);

    const res = await request(app.server)
      .post('/employees/import')
      .set('content-type', 'text/csv')
      .send(csv);

    expect(res.status).toBe(201);
    expect(res.body.summary).toMatchObject({
      total: 2,
      created: 2,
      updated: 0,
      failed: 0
    });

    const found = await prisma.employee.count({
      where: { email: { in: [firstEmail, secondEmail] } }
    });

    expect(found).toBe(2);
  });

  it('upserts existing rows by email and returns updated count', async () => {
    const targetEmail = `import.${runId}.alice@acme.test`;

    const csv = buildCsv([
      ['Import Alice Updated', targetEmail, 'Platform', '2600', 'USD']
    ]);

    const res = await request(app.server)
      .post('/employees/import')
      .set('content-type', 'text/csv')
      .send(csv);

    expect(res.status).toBe(200);
    expect(res.body.summary).toMatchObject({
      total: 1,
      created: 0,
      updated: 1,
      failed: 0
    });

    const employee = await prisma.employee.findUnique({
      where: { email: targetEmail }
    });

    expect(employee?.name).toBe('Import Alice Updated');
    expect(employee?.department).toBe('Platform');
    expect(employee?.baseSalary).toBe(2600);
  });

  it('returns 400 when csv header is invalid', async () => {
    const csv = 'fullName,email,department,baseSalary,currency\nJohn,john@acme.test,Engineering,1000,USD';

    const res = await request(app.server)
      .post('/employees/import')
      .set('content-type', 'text/csv')
      .send(csv);

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: 'csv.header' })
      ])
    );
  });

  it('returns 400 when csv has no data rows', async () => {
    const csv = 'name,email,department,baseSalary,currency';

    const res = await request(app.server)
      .post('/employees/import')
      .set('content-type', 'text/csv')
      .send(csv);

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: 'csv' })
      ])
    );
  });

  it('returns 400 when csv contains duplicate emails in same payload', async () => {
    const duplicateEmail = `import.${runId}.duplicate@acme.test`;
    cleanupEmails.push(duplicateEmail);

    const csv = buildCsv([
      ['Duplicate One', duplicateEmail, 'Engineering', '1500', 'USD'],
      ['Duplicate Two', duplicateEmail, 'HR', '1600', 'USD']
    ]);

    const res = await request(app.server)
      .post('/employees/import')
      .set('content-type', 'text/csv')
      .send(csv);

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: expect.stringContaining('row.') })
      ])
    );
  });
});
