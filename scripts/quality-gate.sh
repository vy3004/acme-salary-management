#!/usr/bin/env bash
set -euo pipefail

DB_URL="${DATABASE_URL:-postgresql://postgres:postgres@127.0.0.1:5432/acme_salary_dev?schema=public}"

echo "[quality-gate] lint"
pnpm lint

echo "[quality-gate] test (web-only via turbo, api needs DATABASE_URL)"
pnpm --filter web test

echo "[quality-gate] api tests (with DB)"
DATABASE_URL="$DB_URL" pnpm --filter @acme/api test

echo "[quality-gate] docs presence"
required_docs=(
  "docs/assessment/architecture.md"
  "docs/assessment/performance-report.md"
  "docs/assessment/test-strategy.md"
)
for f in "${required_docs[@]}"; do
  if [[ ! -f "$f" ]]; then
    echo "Missing required doc: $f" >&2
    exit 1
  fi
done

echo "[quality-gate] PASS"
