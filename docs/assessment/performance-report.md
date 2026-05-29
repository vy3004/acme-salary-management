# Performance Report

## Test environment
- Runtime: Node.js (version to fill after implementation)
- DB: PostgreSQL (local)
- Queue: Redis + BullMQ
- Dataset: 10,000 employees (seeded)

## Metrics target
| Metric | Target |
|---|---|
| Employee list API p95 (`GET /employees`) | < 200ms |
| Payroll run create/enqueue p95 | < 150ms |
| Payroll 10k processing completion | 2s-5s target band |
| Employees page first load | < 2s |
| Filter/search response (perceived) | < 300ms |

## Measurement commands
```bash
pnpm --filter @acme/api prisma:seed
pnpm --filter @acme/api benchmark:employees
pnpm --filter @acme/api test perf-smoke.test.ts
```

## Results (fill after implementation)
| Metric | Result | Pass/Fail | Notes |
|---|---:|---|---|
| Employee list API p95 | TBD | TBD | |
| Payroll run enqueue p95 | TBD | TBD | |
| Payroll 10k completion | TBD | TBD | |
| Employees first load | TBD | TBD | |
| Filter/search response | TBD | TBD | |

## Optimization notes
- Use server-side pagination/filter/sort.
- Add composite indexes for employee filters and run lookups.
- Keep expensive payroll calculations off request path via worker.
- Record request timing logs for endpoint-level observability.

## Known limits on free-tier deploy
- Cold start may increase first request latency.
- Benchmark evidence should be captured locally and documented separately from hosted first-hit behavior.
