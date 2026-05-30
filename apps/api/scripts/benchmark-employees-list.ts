import { buildApp } from '../src/app';

const ITERATIONS = 20;

async function main() {
  const app = await buildApp();
  await app.ready();

  try {
    const samples: number[] = [];

    for (let i = 0; i < ITERATIONS; i++) {
      const start = performance.now();
      const response = await app.inject({
        method: 'GET',
        url: '/employees?page=1&size=20&sortBy=name&sortOrder=asc'
      });
      const elapsed = performance.now() - start;

      if (response.statusCode !== 200) {
        throw new Error(`Expected 200, got ${response.statusCode}`);
      }

      samples.push(elapsed);
    }

    samples.sort((a, b) => a - b);
    const p95Index = Math.ceil(samples.length * 0.95) - 1;
    const p95 = samples[p95Index] ?? 0;

    console.log(`p95_ms=${Math.round(p95)}`);
  } finally {
    await app.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
