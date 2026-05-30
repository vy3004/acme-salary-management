import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { sendError, zodValidationError } from '../../lib/error';
import { calculateCompensationScenario } from './compensation-scenario.service';

const compensationScenarioBodySchema = z
  .object({
    department: z.string().trim().min(1).optional(),
    country: z.string().trim().min(1).optional(),
    increasePercent: z.number().min(0)
  })
  .refine((value) => Boolean(value.department) || Boolean(value.country), {
    message: 'At least one scope filter is required: department or country',
    path: ['scope']
  });

export async function registerCompensationScenarioRoute(app: FastifyInstance) {
  app.post('/compensation/scenario', async (request, reply) => {
    const parsed = compensationScenarioBodySchema.safeParse(request.body);

    if (!parsed.success) {
      return sendError(reply, zodValidationError(parsed.error));
    }

    const result = await calculateCompensationScenario(parsed.data);

    return reply.status(200).send(result);
  });
}
