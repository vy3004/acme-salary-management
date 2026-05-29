import Fastify from 'fastify';
import { registerEmployeeRoutes } from './modules/employee/employee.route';
import { registerHealthRoute } from './modules/health/health.route';
import { registerErrorHandler } from './plugins/error-handler';

export async function buildApp() {
  const app = Fastify({ logger: true });
  await registerErrorHandler(app);
  await registerHealthRoute(app);
  await registerEmployeeRoutes(app);
  return app;
}
