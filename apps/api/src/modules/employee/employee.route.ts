import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getEmployeeById, listEmployees, updateEmployee } from './employee.service';
import { employeeListQuerySchema } from './employee.query.schema';
import {
  employeeExists,
  getCurrentSalary,
  getSalaryAtDate,
  getSalaryHistory
} from './employee-salary-history.service';
import { AppError, sendError, zodValidationError } from '../../lib/error';

const employeeSalaryHistoryQuerySchema = z.object({
  current: z
    .union([z.literal('true'), z.literal('false')])
    .optional()
    .transform((value) => value === 'true'),
  at: z.string().date().optional()
});

const patchBodySchema = z.object({
  department: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1).optional(),
  expectedVersion: z.number().int().min(1)
});

export async function registerEmployeeRoutes(app: FastifyInstance) {
  app.get('/employees', async (request, reply) => {
    const parsed = employeeListQuerySchema.safeParse(request.query);

    if (!parsed.success) {
      return sendError(reply, zodValidationError(parsed.error));
    }

    return listEmployees(parsed.data);
  });

  app.get('/employees/:employeeId/salary-history', async (request, reply) => {
    const params = request.params as { employeeId?: string };
    const employeeId = params.employeeId ?? '';

    const employeeIdSchema = z.string().min(1);
    const parsedEmployeeId = employeeIdSchema.safeParse(employeeId);
    if (!parsedEmployeeId.success) {
      return sendError(reply, zodValidationError(parsedEmployeeId.error));
    }

    const exists = await employeeExists(employeeId);
    if (!exists) {
      return sendError(
        reply,
        new AppError(400, 'VALIDATION_ERROR', 'Request validation failed', [
          {
            path: 'employeeId',
            message: 'Employee does not exist'
          }
        ])
      );
    }

    const parsedQuery = employeeSalaryHistoryQuerySchema.safeParse(request.query);
    if (!parsedQuery.success) {
      return sendError(reply, zodValidationError(parsedQuery.error));
    }

    if (parsedQuery.data.current) {
      return getCurrentSalary(employeeId);
    }

    if (parsedQuery.data.at) {
      return getSalaryAtDate(employeeId, new Date(parsedQuery.data.at));
    }

    return getSalaryHistory(employeeId);
  });

  app.patch('/employees/:employeeId', async (request, reply) => {
    const params = request.params as { employeeId?: string };
    const employeeId = params.employeeId ?? '';

    const parsed = patchBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return sendError(reply, zodValidationError(parsed.error));
    }

    try {
      return await updateEmployee(employeeId, parsed.data);
    } catch (error) {
      if (error instanceof AppError && error.statusCode === 409) {
        const current = await getEmployeeById(employeeId);

        return reply.status(409).send({
          code: 'CONFLICT',
          message: error.message,
          ...(current ? { latest: current } : {})
        });
      }

      if (error instanceof AppError) {
        return sendError(reply, error);
      }

      throw error;
    }
  });
}
