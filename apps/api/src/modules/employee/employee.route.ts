import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { createEmployee, deleteEmployee, listEmployees, updateEmployee } from './employee.service';
import { employeeListQuerySchema } from './employee.query.schema';
import {
  employeeExists,
  getCurrentSalary,
  getSalaryAtDate,
  getSalaryHistory
} from './employee-salary-history.service';
import { importCsv } from '../import/import.service';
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

    return updateEmployee(employeeId, parsed.data);
  });

  app.post('/employees', async (request, reply) => {
    const parsed = z.object({
      name: z.string().trim().min(1),
      email: z.string().email(),
      department: z.string().trim().min(1),
      baseSalary: z.number().int().min(0),
      currency: z.string().trim().min(1)
    }).safeParse(request.body);

    if (!parsed.success) {
      return sendError(reply, zodValidationError(parsed.error));
    }

    try {
      const employee = await createEmployee(parsed.data);
      return reply.status(201).send(employee);
    } catch (err) {
      if (err instanceof AppError && err.statusCode === 409) {
        return sendError(reply, err);
      }
      throw err;
    }
  });

  app.delete('/employees/:employeeId', async (request, reply) => {
    const params = request.params as { employeeId?: string };
    const employeeId = params.employeeId ?? '';

    try {
      await deleteEmployee(employeeId);
      return reply.status(204).send();
    } catch (err) {
      if (err instanceof AppError && err.statusCode === 404) {
        return sendError(reply, err);
      }
      throw err;
    }
  });

  app.post('/employees/import', async (request, reply) => {
    const rawBody = typeof request.body === 'string' ? request.body : '';

    const result = await importCsv(rawBody);

    if (!result.ok) {
      return sendError(
        reply,
        new AppError(400, 'VALIDATION_ERROR', 'CSV import validation failed', result.errors)
      );
    }

    return reply.status(result.statusCode).send({ summary: result.summary });
  });
}
