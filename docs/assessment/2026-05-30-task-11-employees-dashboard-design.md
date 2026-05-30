# Task 11 — Employees Dashboard Page Design

**Date:** 2026-05-30
**Project:** ACME Salary Management
**Scope:** Web Employees dashboard module (Task 11)

---

## 1) Goal
Build dashboard-style Employees page for HR with server-backed list management:
- list employees
- search/filter/sort/paginate
- create employee
- edit employee
- delete employee

This scope intentionally excludes KPI cards/charts for this task. Those move to later reporting tasks.

---

## 2) Chosen Stack
- Vite + React + TypeScript
- react-router-dom (routing)
- @tanstack/react-query (server state)
- ky (HTTP client)
- react-hook-form + zod (form + validation)
- Tailwind CSS + shadcn/ui (UI primitives)
- vitest + @testing-library/react (UI tests)

### Why this stack
- Matches React+Node interview positioning
- Keeps frontend focused on React fundamentals
- Avoids unnecessary state library complexity (no Zustand for now)
- Reuses zod validation style already used in backend

---

## 3) Architecture

### 3.1 Module boundaries
1. **App shell**
   - dashboard layout (sidebar + topbar + content outlet)
2. **Employees feature**
   - page container + toolbar + table + dialogs
3. **Data access layer**
   - API client wrapper + employees query/mutation hooks
4. **Form layer**
   - shared zod schema for create/edit + RHF integration

Each unit has single role and thin interface.

### 3.2 Data flow
1. User opens `/employees`
2. Page state (page, search, filters, sort) builds query params
3. React Query fetches list via `ky`
4. Response renders table + pagination
5. Create/Edit/Delete actions call mutations
6. On success, invalidate/refetch employees query

### 3.3 Error handling
- Query error: inline alert + retry action
- Mutation error: dialog-level error message
- Validation error: field-level messages from zod/RHF
- Empty state: explicit “No employees found” message

---

## 4) Route Design
- `/` -> redirect to `/employees`
- `/employees` -> Employees dashboard page

Create/Edit handled via modal dialogs on same route (no separate detail route in this task).

---

## 5) UI Design (Task 11 Scope)

### 5.1 Layout
- Dashboard shell (sidebar + topbar)
- Page header: title `Employees` + `Add employee` button

### 5.2 Toolbar
- Search input (name/email)
- Country filter (`Select`)
- Department filter (`Select`)
- Sort field (`Select`)
- Sort direction (`Select`)

### 5.3 Employees table columns
- Name
- Email
- Department
- Country
- Gross Salary
- Tax %
- Net Salary
- Actions

### 5.4 Row actions
- **Edit**: open prefilled dialog
- **Delete**: open confirm dialog

### 5.5 Pagination
- Prev/Next controls
- Current page indicator

### 5.6 Non-happy states
- loading skeleton rows
- empty state
- error state with retry

---

## 6) API Contract Usage
Frontend expects existing backend contracts:
- `GET /employees` with query params for paging/filter/sort/search
- `POST /employees`
- `PATCH /employees/:id`
- `DELETE /employees/:id`

Frontend keeps payload/response mapping localized in API layer to avoid leaking transport details into UI components.

---

## 7) Testing Strategy (Strict TDD)

### RED tests first
`EmployeesPage.test.tsx` covers:
1. renders employee list on successful fetch
2. sends correct params when search/filter/sort/page changes
3. create success -> new row visible after refetch
4. edit success -> row values updated
5. delete success -> row removed after refetch
6. loading/error/empty states render correctly

### GREEN implementation
- minimal implementation to satisfy tests
- no extra scope (no charts/KPI cards)

### Verification
- run feature tests first
- run full web test suite
- run typecheck

---

## 8) Out of Scope (Explicit)
- KPI summary cards
- charts/analytics widgets
- employee detail page
- optimistic updates (can be added later if needed)
- global client-state manager (Zustand)

---

## 9) Risks and Mitigations
1. **Over-scope risk from dashboard polish**
   - Mitigation: keep strict Task 11 boundary; no KPI/charts.
2. **Contract drift risk**
   - Mitigation: centralize API mapping + test with realistic response fixtures.
3. **Flaky UI tests risk**
   - Mitigation: deterministic mocks, explicit waits, avoid timing assumptions.

---

## 10) Done Criteria for Task 11
- Employees dashboard route works end-to-end against API contract
- CRUD + list controls pass tests
- loading/error/empty handled
- no unintended scope expansion
- commits follow project rules (manual human commit, no AI mention)
