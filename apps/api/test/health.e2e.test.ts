import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { buildApp } from '../src/app';

describe('GET /health', () => {
  it('returns ok and uptime shape', async () => {
    const app = await buildApp();

    try {
      await app.ready();
      const res = await request(app.server).get('/health');

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ status: 'ok' });
      expect(typeof res.body.uptime).toBe('number');
    } finally {
      await app.close();
    }
  });
});
