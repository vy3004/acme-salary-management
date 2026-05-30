import { buildApp } from './app';
import { createRedisConnection } from './lib/redis';
import { createBullMqPayrollRunQueue } from './modules/payroll/payroll-run.queue';

const connection = createRedisConnection();
const { queueAdapter } = createBullMqPayrollRunQueue(connection);

const app = await buildApp({ payrollRunQueue: queueAdapter });

app.addHook('onClose', async () => {
  await queueAdapter.close();
});

try {
  await app.listen({ port: 3001, host: '0.0.0.0' });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
