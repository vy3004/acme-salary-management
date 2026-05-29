import Fastify from 'fastify';
import { registerHealthRoute } from './modules/health/health.route';

export async function buildApp() {
  const app = Fastify({ logger: true });
  await registerHealthRoute(app);
  return app;
}
