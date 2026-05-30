# Architecture Overview

## System Context

```
┌──────────┐       ┌───────────┐       ┌──────────┐
│  Web UI  │ ────> │  API      │ ────> │  Queue   │
│ (Vite    │ <──── │ (Fastify) │       │ (BullMQ) │
│  React)  │       │           │       └────┬─────┘
└──────────┘       └───────────┘            │
                        │ ┌───────────┐      │
                        ├>│  Prisma   │ <────┘
                        │ │ (ORM)     │
                        │ └─────┬─────┘
                        │       ▼
                        │  ┌──────────┐
                        │  │ PG SQL   │
                        │  │ (Store)  │
                        │  └──────────┘
                        │
                        │ ┌──────────┐
                        └>│  Redis   │
                          │ (Ephem)  │
                          └──────────┘
```

## Design Decisions

### Monorepo (pnpm + turborepo)
- Share TypeScript configs and lint rules across API/Web.
- Single command workspace management.

### Queue + Worker (BullMQ + Redis)
- Payroll processing for 10k employees off the request path.
- Worker polls → transforms queued → running → done/failed.
- Separate process from API: no server blocking.

### Database: PostgreSQL
- Durability: data survives restarts (vs SQLite ephemeral).
- Concurrency: proper transaction isolation for payroll state.

### Web: Vite + React (no Next.js)
- Direct read of React skill for interview.
- Avoids server-component abstraction for this scope.
- react-router-dom for client-side routing.

## Boundaries

| Layer | Module | Depends |
|-------|--------|---------|
| API routes | employee, payroll, compensation, report, import, health | Zod schema + service layer |
| Service | employees, payroll-run, compensation-scenario | Prisma (DB), queue adapter |
| Queue | BullMQ queue adapter | Redis connection |
| Worker | payroll-run.worker.ts | Queue, Prisma |
| Domain | payroll-engine.ts (pure calc) | None (no IO) |

## File Layout

```
apps/api/src/
  modules/
    employee/           — CRUD + salary history
    payroll/            — runs, queue, worker, engine
    report/             — summary endpoint
    import/             — CSV import
    compensation/       — scenario planning
  lib/
    prisma.ts           — client singleton
    redis.ts            — connection singleton
    error.ts            — error types
  plugins/
    error-handler.ts    — global handler

apps/web/src/
  features/
    employees/          — dashboard + CRUD dialogs
    payroll-runs/       — create, list, detail with polling
  lib/
    api-client.ts       — fetch wrapper
  components/
    DataTable.tsx       — reusable table
```

## Trade-offs
- No full country-rule engine → 2 countries deep, extensible interface.
- No websocket → polling (3s) enough for assignment scope.
- No auth → focus on domain contracts and architecture.
