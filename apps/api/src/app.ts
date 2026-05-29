import Fastify from 'fastify';
import { registerEmployeeRoutes } from './modules/employee/employee.route';
import { registerHealthRoute } from './modules/health/health.route';
import { registerPayrollRunRoutes } from './modules/payroll/payroll-run.route';
import { registerErrorHandler } from './plugins/error-handler';

export async function buildApp() {
  const app = Fastify({ logger: true });

  // Parse text/csv bodies as raw string
  app.addContentTypeParser(
    'text/csv',
    { parseAs: 'string', bodyLimit: 10 * 1024 * 1024 },
    (_req, body, done) => {
      done(null, typeof body === 'string' ? body : '');
    }
  );

  await registerErrorHandler(app);
  await registerHealthRoute(app);
  await registerEmployeeRoutes(app);
  await registerPayrollRunRoutes(app);
  return app;
}
