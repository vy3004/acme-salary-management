import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { AppError, sendError, zodValidationError } from '../../lib/error';
import type { PayrollRunQueue } from './payroll-run.queue';
import { createPayrollRun, getPayrollRunById, processPayrollRun } from './payroll-run.service';

const createPayrollRunBodySchema = z.object({
  periodMonth: z.number().int().min(1).max(12),
  periodYear: z.number().int().min(2020).max(2100)
});

export async function registerPayrollRunRoutes(
  app: FastifyInstance,
  deps: { payrollRunQueue: PayrollRunQueue }
) {
  app.post('/payroll-runs', async (request, reply) => {
    const parsed = createPayrollRunBodySchema.safeParse(request.body);

    if (!parsed.success) {
      return sendError(reply, zodValidationError(parsed.error));
    }

    const run = await createPayrollRun(parsed.data, deps.payrollRunQueue);

    return reply.status(202).send(run);
  });

  app.get('/payroll-runs/:runId', async (request, reply) => {
    const params = request.params as { runId?: string };
    const runId = params.runId ?? '';

    const idSchema = z.string().min(1);
    const parsedId = idSchema.safeParse(runId);
    if (!parsedId.success) {
      return sendError(reply, zodValidationError(parsedId.error));
    }

    // getPayrollRunById throws AppError 404 when not found
    const run = await getPayrollRunById(runId);

    return reply.status(200).send(run);
  });

  app.post('/payroll-runs/:runId/process', async (request, reply) => {
    const params = request.params as { runId?: string };
    const runId = params.runId ?? '';

    const idSchema = z.string().min(1);
    const parsedId = idSchema.safeParse(runId);
    if (!parsedId.success) {
      return sendError(reply, zodValidationError(parsedId.error));
    }

    const bodySchema = z.object({
      mode: z.enum(['success', 'fail'])
    });
    const parsedBody = bodySchema.safeParse(request.body);
    if (!parsedBody.success) {
      return sendError(reply, zodValidationError(parsedBody.error));
    }

    const run = await processPayrollRun(runId, parsedBody.data.mode);

    return reply.status(200).send(run);
  });
}
