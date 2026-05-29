# Demo Script (5-7 minutes)

## Goal
Show product completeness, usability, and performance signals aligned to grading rubric.

## Demo prerequisites
- Database up and seeded
- API and web running
- Fixture CSV files available in `fixtures/csv/`

## Suggested flow

### 1) Open product and state context (30s)
- "HR currently manages salary on spreadsheets. This app handles employee data, rule config, payroll run, and reporting."

### 2) Show employee import happy path (60s)
- Upload `fixtures/csv/employees-demo-200.csv`
- Show success summary (rows inserted/updated)

### 3) Show employee import validation path (60s)
- Upload `fixtures/csv/employees-demo-invalid.csv`
- Show error envelope with row + field details
- Emphasize deterministic validation and actionable feedback

### 4) Show employee list usability (60s)
- Filter by country and department
- Sort by name/salary field
- Demonstrate pagination and quick search

### 5) Show payroll run lifecycle (90s)
- Create payroll run for period
- Show status moving `queued -> running -> done`
- Mention async queue prevents UI/API blocking

### 6) Show reporting and explainability (60s)
- Open run summary by country/department
- Open per-employee breakdown (gross/tax/deduction/net)

### 7) Show performance and engineering evidence (60s)
- Present p95 employee-list metric
- Present 10k run processing time
- Show test and docs evidence

## Quick score boosters (fast to implement, high interview value)
1. Keep 2 CSV files: one valid, one invalid.
2. Show one status-chip timeline for payroll run.
3. Expose benchmark output in docs (`p95_ms=...`).
4. Keep "Deliberately not built" section explicit with rationale.
5. Use one architecture diagram with clear boundaries.
6. Keep one command for full quality gate (`lint + test + e2e + docs`).

## Q&A answers (likely interviewer questions)

### Why this stack?
- React + Node directly aligns role requirement.
- Fastify gives strong latency baseline.
- Queue worker supports 10k batch without blocking API.

### What did you choose not to build?
- Auth/RBAC, full-country legal compliance, audit ledger, payslip distribution, websocket.
- Reason: maintain focused MVP while preserving extension points.

### How did you ensure quality?
- TDD-first on core domain and contracts.
- Integration + e2e smoke path.
- Deterministic seed + measurable performance report.
