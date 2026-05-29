import type { FastifyReply } from 'fastify';
import type { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: Array<{ path: string; message: string }>,
    public readonly meta?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function zodValidationError(error: ZodError): AppError {
  return new AppError(
    400,
    'VALIDATION_ERROR',
    'Request validation failed',
    error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message
    }))
  );
}

export function sendError(reply: FastifyReply, error: AppError): void {
  reply.status(error.statusCode).send({
    code: error.code,
    message: error.message,
    ...(error.details ? { details: error.details } : {})
  });
}
