# ACME Salary Management

Salary Management assessment — full-stack web application.

## Stack
- pnpm workspace + turborepo
- API: Fastify + Prisma + PostgreSQL + Zod
- Queue/worker: BullMQ + Redis
- Web: Vite + React + TypeScript + Tailwind + shadcn/ui
- Test: Vitest + Supertest + @testing-library/react + Playwright

## Quick start

```bash
pnpm install
cp apps/api/.env.example apps/api/.env

# Start infrastructure
docker compose -f apps/api/docker-compose.postgres.yml up -d
docker compose -f apps/api/docker-compose.redis.yml up -d

# Seed 10k employees
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/acme_salary_dev?schema=public" \
  pnpm --filter @acme/api prisma:seed

# Start API
pnpm --filter @acme/api dev

# Start payroll worker (new terminal)
pnpm --filter @acme/api worker:payroll

# Start web app (new terminal)
pnpm --filter @acme/web dev
```

## Verification commands

```bash
# API tests (requires DATABASE_URL + Postgres up)
pnpm --filter @acme/api test
pnpm --filter @acme/api typecheck

# Web tests
pnpm --filter @acme/web test
pnpm --filter @acme/web typecheck

# E2E smoke
pnpm --filter @acme/web test:e2e

# Full workspace
pnpm test
pnpm typecheck
```

## Benchmark

```bash
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/acme_salary_dev?schema=public" \
  pnpm --filter @acme/api benchmark:employees
```

## Project status

All core features implemented via TDD:

- [x] Employee list with filter/sort/pagination (+ search)
- [x] Employee CRUD (create/edit/delete)
- [x] Salary history (current, at-date, full timeline)
- [x] CSV import with row-level validation errors
- [x] Optimistic concurrency control (OCC) on update
- [x] Payroll run lifecycle (create → queue → running → done/failed)
- [x] Payroll summary by country and department
- [x] Compensation scenario planning (read-only impact projection)
- [x] Web employees dashboard (filter/sort/paginate + CRUD dialogs)
- [x] Web payroll run create + detail with status polling
- [x] E2E smoke test (create → view payroll run)
- [x] Performance benchmark: p95 = 5ms for 10k employee list

## Architecture

```
Web (Vite+React)  →  API (Fastify)  →  DB (PostgreSQL)
                       ↕
                   Queue (BullMQ+Redis)  →  Worker (payroll-run)
```

See `docs/assessment/architecture.md` for details.
