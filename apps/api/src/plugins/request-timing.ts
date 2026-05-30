import type { FastifyInstance } from 'fastify';

export async function registerRequestTimingPlugin(app: FastifyInstance) {
  app.addHook('onResponse', async (request, reply) => {
    const ms = reply.elapsedTime;

    request.log.info(
      {
        requestId: request.id,
        method: request.method,
        url: request.url,
        statusCode: reply.statusCode,
        ms: Number(ms.toFixed(2))
      },
      'request_completed'
    );
  });
}
