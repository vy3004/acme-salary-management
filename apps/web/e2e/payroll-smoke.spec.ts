import { expect, test } from '@playwright/test'

test('HR can create payroll run and view summary-ish detail', async ({ page }) => {
  await page.goto('/payroll-runs')

  await page.getByRole('button', { name: /create payroll run/i }).click()

  await expect(page.getByText(/queued/i)).toBeVisible()

  await page.getByRole('button', { name: /view details/i }).click()

  await expect(page.getByLabel(/payroll run detail/i)).toBeVisible()
  await expect(page.getByText(/status:/i)).toBeVisible()
})
