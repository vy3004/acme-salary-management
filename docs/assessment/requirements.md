# Salary Management Assessment - Requirements & Scope

## Product goal
Build web-based salary management software for HR handling 10,000 employees across countries, replacing spreadsheet workflow.

## Persona
- Primary persona: HR Manager

## In scope (this submission)
1. Employee management
   - Employee list with pagination/filter/sort
   - Employee CRUD (minimum needed fields)
2. Payroll rule management
   - Versioned country rule configuration
   - Activate rule version by effective period
3. Payroll run lifecycle
   - Create payroll run
   - Async processing via queue/worker
   - Status tracking and retry
4. Payroll results and reporting
   - Per-employee gross/tax/deduction/net breakdown
   - Summary by country and department
5. Data ingestion
   - CSV import with validation errors and row-level details
6. Scale evidence
   - Seed 10,000 employees and measure critical endpoints
7. Scenario Planning
   - HR selects department/country and inputs salary increase percentage.
   - System returns projected new payroll fund for selected scope.
   - System returns impact percentage on global payroll fund.
   - Constraint: read-only calculation (no DB mutation).

## Deliberately NOT built (and why)
These are intentionally excluded to keep scope focused while still proving senior engineering judgment.

1. Authentication / RBAC / SSO
   - Why not: assessment focus is payroll domain behavior, contract quality, and architecture decisions.
2. Full legal compliance for all countries
   - Why not: legal payroll engines are large products; scope stays on extensible architecture and contract-first delivery.
3. Approval workflow (maker-checker)
   - Why not: adds significant state machine and role complexity not required for validating core flow.
4. Immutable audit/event store
   - Why not: valuable in production, but out of scope for this timeline.
5. Payslip PDF generation/distribution
   - Why not: output channel concern; current value focus is correctness of payroll calculation and run lifecycle.
6. Currency FX conversion engine
   - Why not: kept single-currency per employee in MVP to avoid non-core complexity.
7. Websocket real-time updates
   - Why not: polling on run status is enough for assignment scope and simpler to operate.
8. Compensation Outlier Detection (Pay Equity Insights)
   - Why not: statistical false-positive risk for small departments; needs guardrails before production.
9. Production database durability
   - Decision: PostgreSQL is required for deployment durability and stronger concurrency semantics.
   - Why: cloud SQLite storage is ephemeral across restarts/deploys and weak for credible performance evidence.
   - Local development remains deterministic via Prisma workflows and isolated test data setup.

## Trade-offs and upgrade roadmap
1. Current priority: complete business-critical flow with strict TDD and stable contracts.
   - Queue/worker lifecycle with BullMQ + Redis
   - Scenario Planning endpoint (read-only impact projection)
2. Near-term upgrades after core flow completion:
   - Payroll result breakdown/reporting views
   - Retry/backoff tuning and dead-letter handling for queue failures
3. Later production hardening:
   - Postgres/Supabase migration
   - Observability baseline (structured logs/metrics/traces)
   - Audit/event store for compliance-heavy environments
4. Explicitly chosen not to optimize prematurely:
   - Do not add infrastructure/features that are not required to prove assignment goals.
   - Prefer clear trade-off documentation over speculative complexity.

## Current implementation status
- Done: employee list/filter/search/sort, temporal salary history, OCC patch, CSV import with row-level validation, payroll-run create/status contracts.
- In progress: BullMQ + Redis queue/worker integration for payroll-run lifecycle.
- Planned next: compensation scenario endpoint implementation and reporting slices.

## Functional completion checklist
- [x] HR can import employee CSV and see row-level errors for invalid rows.
- [x] HR can view employees with filter/sort/pagination.
- [ ] HR can activate rule version by country and period.
- [ ] HR can create payroll run and observe queued -> running -> done/failed via queue worker.
- [ ] HR can view payroll summary and per-employee breakdown.
- [ ] 10,000-employee seed and performance evidence captured.
- [ ] HR can run compensation scenario planning (read-only projection).

## CSV source for demo
To avoid dependency on external files, demo CSV files are kept inside repository.

Planned fixture files:
- `fixtures/csv/employees-demo-200.csv` (happy path)
- `fixtures/csv/employees-demo-invalid.csv` (validation errors)
- `fixtures/csv/employees-10000.csv` (performance demo)

Planned generator script:
- `apps/api/scripts/generate-employees-csv.ts`
- Command: `pnpm --filter @acme/api csv:generate`

## Functional completion checklist
- [ ] HR can import employee CSV and see row-level errors for invalid rows.
- [ ] HR can view employees with filter/sort/pagination.
- [ ] HR can activate rule version by country and period.
- [ ] HR can create payroll run and observe queued -> running -> done/failed.
- [ ] HR can view payroll summary and per-employee breakdown.
- [ ] 10,000-employee seed and performance evidence captured.

## Notes
- Keep strict RED -> GREEN TDD slices for all new features.
- Favor business-value-first delivery order: Scenario Planning before analytical outlier module.
