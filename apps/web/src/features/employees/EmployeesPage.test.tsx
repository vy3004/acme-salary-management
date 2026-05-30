import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { EmployeesPage } from './EmployeesPage'

const mockEmployees = {
  data: [
    { id: '1', name: 'Jane Smith', email: 'jane@test.com', department: 'Engineering', country: 'VN', baseSalary: 50000, currency: 'VND', taxPercentage: 10, version: 1 },
    { id: '2', name: 'John Doe', email: 'john@test.com', department: 'Marketing', country: 'US', baseSalary: 60000, currency: 'USD', taxPercentage: 15, version: 1 },
  ],
  meta: { page: 1, size: 20, total: 2 },
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/employees']}>
        <EmployeesPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.restoreAllMocks()
})

describe('EmployeesPage', () => {
  it('shows loading state initially', () => {
    globalThis.fetch = vi.fn(() => new Promise(() => {})) as unknown as typeof fetch
    renderPage()
    expect(screen.getByText(/loading/i)).toBeInTheDocument()
  })

  it('renders employees list after fetch', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockEmployees),
    })
    renderPage()
    await waitFor(() => {
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    })
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('shows error state on fetch failure', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error'))
    renderPage()
    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument()
    })
  })

  it('shows empty state when no employees', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: [], meta: { page: 1, size: 20, total: 0 } }),
    })
    renderPage()
    await waitFor(() => {
      expect(screen.getByText(/no employees/i)).toBeInTheDocument()
    })
  })
})
