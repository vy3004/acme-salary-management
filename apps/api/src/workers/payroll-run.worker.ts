import { createRedisConnection } from '../lib/redis';
import { createPayrollRunWorker } from '../modules/payroll/payroll-run.worker';

const connection = createRedisConnection();
const worker = createPayrollRunWorker(connection);

async function shutdown() {
  await worker.close();
}

process.on('SIGINT', async () => {
  await shutdown();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await shutdown();
  process.exit(0);
});
