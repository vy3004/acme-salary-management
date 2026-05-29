import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { buildApp } from '../src/app';

describe('GET /employees', () => {
  it('returns paginated list shape', async () => {
    const app = await buildApp();

    try {
      await app.ready();
      const res = await request(app.server).get('/employees?page=1&size=20');

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('meta');
      expect(res.body.meta).toMatchObject({ page: 1, size: 20 });
    } finally {
      await app.close();
    }
  });
});
