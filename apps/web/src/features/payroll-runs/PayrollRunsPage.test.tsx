import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { PayrollRunsPage } from './PayrollRunsPage'

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/payroll-runs']}>
        <PayrollRunsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('PayrollRunsPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('creates run and shows queued status chip', async () => {
    const user = userEvent.setup()

    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ id: 'run_1', periodMonth: 6, periodYear: 2030, status: 'queued' }),
    }) as unknown as typeof fetch

    renderPage()

    await user.click(screen.getByRole('button', { name: /create payroll run/i }))

    await waitFor(() => {
      expect(screen.getByText(/queued/i)).toBeInTheDocument()
    })
  })
})
