import type { FastifyInstance } from 'fastify';
import { AppError } from '../lib/error';

export async function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
        ...(error.meta ?? {})
      });
    }

    request.log.error({ err: error }, 'unhandled_error');

    return reply.status(500).send({
      code: 'INTERNAL_ERROR',
      message: 'Internal server error'
    });
  });

  app.setNotFoundHandler((_request, reply) => {
    return reply.status(404).send({
      code: 'NOT_FOUND',
      message: 'Route not found'
    });
  });
}
