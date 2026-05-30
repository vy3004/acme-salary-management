import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { sendError, zodValidationError } from '../../lib/error';
import { getPayrollRunSummary } from './report.service';

const ParamsSchema = z.object({ runId: z.string().min(1) });

export async function registerPayrollSummaryRoute(app: FastifyInstance) {
  app.get('/payroll-runs/:runId/summary', async (request, reply) => {
    const parsed = ParamsSchema.safeParse(request.params);

    if (!parsed.success) {
      return sendError(reply, zodValidationError(parsed.error));
    }

    const summary = await getPayrollRunSummary(parsed.data.runId);

    return reply.status(200).send(summary);
  });
}
