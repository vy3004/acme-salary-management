import Fastify from 'fastify';
import { registerEmployeeRoutes } from './modules/employee/employee.route';
import { registerHealthRoute } from './modules/health/health.route';

export async function buildApp() {
  const app = Fastify({ logger: true });
  await registerHealthRoute(app);
  await registerEmployeeRoutes(app);
  return app;
}
