import type { FastifyInstance } from 'fastify';
import { listEmployees } from './employee.service';

export async function registerEmployeeRoutes(app: FastifyInstance) {
  app.get('/employees', async (request) => {
    const query = request.query as { page?: string; size?: string };

    const page = Number.parseInt(query.page ?? '1', 10);
    const size = Number.parseInt(query.size ?? '20', 10);

    return listEmployees({
      page: Number.isNaN(page) ? 1 : page,
      size: Number.isNaN(size) ? 20 : size
    });
  });
}
