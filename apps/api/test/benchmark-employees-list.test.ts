import { describe, expect, it } from 'vitest'
import { execSync } from 'node:child_process'

describe('Benchmark — employee list', () => {
  it('benchmark script outputs p95 metric', () => {
    const stdout = execSync(
      'pnpm -F @acme/api tsx scripts/benchmark-employees-list.ts',
      { encoding: 'utf-8', timeout: 120_000 }
    )

    expect(stdout).toMatch(/p95_ms=\d+/)
  })
})
