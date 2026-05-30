import { expect, test } from '@playwright/test'

test('HR can create payroll run and view summary-ish detail', async ({ page }) => {
  await page.route('**/api/payroll-runs', async (route) => {
    if (route.request().method() !== 'POST') {
      await route.fallback()
      return
    }

    await route.fulfill({
      status: 202,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'run_e2e_1',
        periodMonth: 6,
        periodYear: 2030,
        status: 'queued',
      }),
    })
  })

  await page.route('**/api/payroll-runs/run_e2e_1', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'run_e2e_1',
        periodMonth: 6,
        periodYear: 2030,
        status: 'running',
      }),
    })
  })

  await page.goto('/payroll-runs')

  await page.getByRole('button', { name: /create payroll run/i }).click()
  await expect(page.getByText(/queued/i)).toBeVisible()

  await page.getByRole('button', { name: /view details run_e2e_1/i }).click()

  await expect(page.getByLabel(/payroll run detail/i)).toBeVisible()
  await expect(page.getByText(/status: running/i)).toBeVisible()
})
