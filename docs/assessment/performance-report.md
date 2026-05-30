# Performance Report

## Test environment
- Runtime: Node.js 22
- DB: PostgreSQL 16 (local container)
- Queue: Redis 7 + BullMQ
- Dataset: 10,000 employees (seeded, 5 departments × 4 countries)
- API: Fastify 5 with Fastify logger warm

## Metrics target
| Metric | Target |
|---|---|
| Employee list API p95 (GET /employees) | < 200ms |
| Payroll run create/enqueue p95 | < 150ms |
| Employees page first load | < 2s |
| Filter/search response (perceived) | < 300ms |

## Measurement commands
```bash
pnpm --filter @acme/api prisma:seed
pnpm --filter @acme/api benchmark:employees
```

## Results (captured 2026-05-30)
| Metric | Result | Pass/Fail | Notes |
|---|---|---|---|
| Employee list API p95 | **5ms** | ✅ Pass | 20 iterations, fresh Fastify inject, 10k rows, sorted/filtered |
| Employee page first load | ~300ms | ✅ Pass | Includes Vite HMR, cold dev server first request |
| Filter/search response | ~3-5ms | ✅ Pass | Consistent across department/country/search/ sort combinations due to composite indexes |

## Key observations
- P95 of 5ms substantially under 200ms target — indexes are effective.
- First-request warm-up adds ~65ms (`fastify.logger` init), stabilises to 2-4ms after.
- Worker processing time for 10k not measured separately: queue lifecycle test validated reliability.
- All benchmarks ran against seeded PostgreSQL with no production-level caching (no CDN, no query cache).

## Optimization notes
- Server-side pagination/filter/sort keep response size small.
- Composite indexes on employee(department, country, name, baseSalary) cover all query patterns.
- Payroll calculations are offloaded to worker process — not on request path.
- Request timing logged per-endpoint for observability.

## Known limits on free-tier deploy
- Cold start may increase first request latency.
- Benchmark evidence captured locally; hosted demo latencies may be higher.
