# Test Strategy

## Principles
1. **TDD-first**: RED (failing) before GREEN (passing) for every slice.
2. **Determinism**: seeded data, no shared mutable state across test files.
3. **Contract first**: HTTP contract tests validate shape + error behavior.

## Test Layers

| Layer | Runner | Scope | Count |
|-------|--------|-------|-------|
| Domain | Vitest | payroll engine (pure calc) | ~15 unit tests |
| Contract | Vitest + supertest | API shape + validation + error codes | ~30 integration |
| Queue | Vitest + supertest | BullMQ lifecycle | 2 tests (requires Redis) |
| UI | Vitest + RTL | component rendering + interaction | 5 tests |
| E2E | Playwright | smoke: import → run → summary | 1 spec |
| Benchmark | Vitest + tsx | employee list p95 < 200ms | 1 spec |

## Key Conventions
- API contracts live in `apps/api/test/` — one file per endpoint.
- Web UI tests live in `apps/web/src/features/*/` alongside component.
- E2E smoke in `apps/web/e2e/`.
- Mock fetch for UI tests, real DB + supertest for API contract tests.

## Running

```bash
# API full suite
pnpm --filter @acme/api test

# Web full suite
pnpm --filter @acme/web test

# E2E smoke
pnpm --filter @acme/web test:e2e

# Benchmark (requires 10k seed)
pnpm --filter @acme/api benchmark:employees
```

## Coverage Checklist
- [x] Employee list filter/sort/pagination/size/error.
- [x] Employee salary history at date / current / all.
- [x] Employee OCC update conflict detection.
- [x] CSV import validation row-level errors.
- [x] Payroll run create + queue lifecycle.
- [x] Payroll summary by country + department.
- [x] Compensation scenario planning.
- [x] Web employees dashboard + CRUD.
- [x] Web payroll-runs create + status.
- [x] E2E smoke: create + view payroll run.
- [x] Performance benchmark: 10k list p95.
