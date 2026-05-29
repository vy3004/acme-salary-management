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

## Deliberately NOT built (and why)
These are intentionally excluded to keep scope focused while still proving senior engineering judgment.

1. Authentication / RBAC / SSO
   - Why not: assignment focuses on payroll domain behavior and system design quality.
2. Full legal compliance for all countries
   - Why not: legal payroll engines are large products; this submission demonstrates extensible architecture with deep support for 2 countries.
3. Approval workflow (maker-checker)
   - Why not: adds significant state machine and role complexity, not required for core flow validation.
4. Immutable audit/event store
   - Why not: high-value production feature but not required for proving core product framing in limited timeline.
5. Full temporal salary history model (effective-dated salary timeline)
   - Why not in current cut: this adds non-trivial data migration/query complexity. MVP currently keeps single base salary per employee for faster delivery.
   - Planned senior upgrade: add `EmployeeSalaryHistory` with `effectiveFrom/effectiveTo` to support "salary at time T".
6. Optimistic concurrency conflict handling for concurrent edits
   - Why not in current cut: MVP focuses on core payroll flow first.
   - Planned senior upgrade: add `version` field and 409 conflict contract (`expectedVersion`) to prevent silent overwrite.
7. Payslip PDF generation/distribution
   - Why not: output channel concern; core value here is calculation correctness and run management.
8. Currency FX conversion engine
   - Why not: kept single-currency per employee in MVP to avoid non-core complexity.
9. Websocket real-time updates
   - Why not: polling is sufficient for assignment and simpler to operate.
5. Payslip PDF generation/distribution
   - Why not: output channel concern; core value here is calculation correctness and run management.
6. Currency FX conversion engine
   - Why not: kept single-currency per employee in MVP to avoid non-core complexity.
7. Websocket real-time updates
   - Why not: polling is sufficient for assignment and simpler to operate.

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
