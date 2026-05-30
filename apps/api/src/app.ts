import Fastify from 'fastify';
import { registerEmployeeRoutes } from './modules/employee/employee.route';
import { registerHealthRoute } from './modules/health/health.route';
import { registerPayrollRunRoutes } from './modules/payroll/payroll-run.route';
import type { PayrollRunQueue } from './modules/payroll/payroll-run.queue';
import { registerCompensationScenarioRoute } from './modules/payroll/compensation-scenario.route';
import { registerPayrollSummaryRoute } from './modules/report/report.route';
import { registerErrorHandler } from './plugins/error-handler';
import { registerRequestTimingPlugin } from './plugins/request-timing';

class NoopPayrollRunQueue implements PayrollRunQueue {
  async enqueue(_runId: string): Promise<void> {}
}

export async function buildApp(deps?: { payrollRunQueue?: PayrollRunQueue }) {
  const app = Fastify({ logger: true });
  const enqueuedRunIds: string[] = [];

  const baseQueue = deps?.payrollRunQueue ?? new NoopPayrollRunQueue();
  const payrollRunQueue: PayrollRunQueue = {
    async enqueue(runId: string) {
      enqueuedRunIds.push(runId);
      await baseQueue.enqueue(runId);
    }
  };

  (app as any).payrollTestQueueEnqueuedRunIds = enqueuedRunIds;

  // Parse text/csv bodies as raw string
  app.addContentTypeParser(
    'text/csv',
    { parseAs: 'string', bodyLimit: 10 * 1024 * 1024 },
    (_req, body, done) => {
      done(null, typeof body === 'string' ? body : '');
    }
  );

  await registerErrorHandler(app);
  await registerRequestTimingPlugin(app);
  await registerHealthRoute(app);
  await registerEmployeeRoutes(app);
  await registerPayrollRunRoutes(app, { payrollRunQueue });
  await registerCompensationScenarioRoute(app);
  await registerPayrollSummaryRoute(app);
  return app;
}
