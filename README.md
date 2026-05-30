# acme-salary-management

Salary Management assessment monorepo.

## Stack
- pnpm workspace + turborepo
- API: Fastify + Prisma + PostgreSQL (durable deploy)
- Queue/worker: BullMQ + Redis
- Validation: Zod
- Tests: Vitest + Supertest

## Quick start (local)

1) Install dependencies

```bash
pnpm install
```

2) Prepare API env

```bash
cp apps/api/.env.example apps/api/.env
```

3) Start Redis (required for queue worker)

```bash
docker compose -f apps/api/docker-compose.redis.yml up -d
```

4) Start API server

```bash
pnpm --filter @acme/api dev
```

5) Start payroll worker (new terminal)

```bash
pnpm --filter @acme/api worker:payroll
```

## Verification commands

API-only:

```bash
pnpm --filter @acme/api test
pnpm --filter @acme/api typecheck
```

Workspace:

```bash
pnpm test
pnpm typecheck
```

## Deploy target (free-friendly)

Recommended: **Render (API) + Upstash Redis**.

Required env vars for API service:

```env
DATABASE_URL=<sqlite-or-postgres-url>
REDIS_URL=<upstash-redis-url>
```

Notes:
- API enqueues payroll runs to BullMQ.
- Worker service must run `pnpm --filter @acme/api worker:payroll` against same `REDIS_URL`.
- `GET /payroll-runs/:runId` is polling endpoint for lifecycle status.
