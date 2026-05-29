import type { FastifyInstance } from 'fastify';
import { listEmployees } from './employee.service';
import { employeeListQuerySchema } from './employee.query.schema';
import { zodValidationError, sendError } from '../../lib/error';

export async function registerEmployeeRoutes(app: FastifyInstance) {
  app.get('/employees', async (request, reply) => {
    const parsed = employeeListQuerySchema.safeParse(request.query);

    if (!parsed.success) {
      return sendError(reply, zodValidationError(parsed.error));
    }

    return listEmployees(parsed.data);
  });
}
