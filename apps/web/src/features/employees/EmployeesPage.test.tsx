import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { EmployeesPage } from './EmployeesPage'

const mockEmployees = {
  data: [
    {
      id: '1',
      name: 'Jane Smith',
      email: 'jane@test.com',
      department: 'Engineering',
      country: 'VN',
      baseSalary: 50000,
      currency: 'VND',
      taxPercentage: 10,
      version: 1,
    },
    {
      id: '2',
      name: 'John Doe',
      email: 'john@test.com',
      department: 'Marketing',
      country: 'US',
      baseSalary: 60000,
      currency: 'USD',
      taxPercentage: 15,
      version: 1,
    },
  ],
  meta: { page: 1, size: 20, total: 2 },
}

function buildEmployeeFetchMock() {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    const method = init?.method ?? 'GET'

    if (url.startsWith('/api/employees?') && method === 'GET') {
      return {
        ok: true,
        json: async () => mockEmployees,
      } as Response
    }

    if (url === '/api/employees' && method === 'POST') {
      return {
        ok: true,
        json: async () => ({
          id: '3',
          name: 'New Employee',
          email: 'new@test.com',
          department: 'Engineering',
          country: 'VN',
          baseSalary: 30000,
          currency: 'VND',
          taxPercentage: 10,
          version: 1,
        }),
      } as Response
    }

    if (url.startsWith('/api/employees/') && method === 'PATCH') {
      return {
        ok: true,
        json: async () => ({ ...mockEmployees.data[0], name: 'Jane Updated', version: 2 }),
      } as Response
    }

    if (url.startsWith('/api/employees/') && method === 'DELETE') {
      return {
        ok: true,
        status: 204,
        json: async () => ({}),
      } as Response
    }

    return {
      ok: false,
      status: 500,
      json: async () => ({}),
    } as Response
  })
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
    }) as unknown as typeof fetch

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    })
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('shows error state on fetch failure', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error')) as unknown as typeof fetch

    renderPage()

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument()
    })
  })

  it('shows empty state when no employees', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: [], meta: { page: 1, size: 20, total: 0 } }),
    }) as unknown as typeof fetch

    renderPage()

    await waitFor(() => {
      expect(screen.getByText(/no employees/i)).toBeInTheDocument()
    })
  })

  it('opens create employee dialog from Add employee button', async () => {
    const user = userEvent.setup()
    globalThis.fetch = buildEmployeeFetchMock() as unknown as typeof fetch

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /add employee/i }))

    expect(screen.getByRole('dialog', { name: /add employee/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
  })

  it('opens edit employee dialog with existing values', async () => {
    const user = userEvent.setup()
    globalThis.fetch = buildEmployeeFetchMock() as unknown as typeof fetch

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    })

    await user.click(screen.getAllByRole('button', { name: /edit/i })[0]!)

    expect(screen.getByRole('dialog', { name: /edit employee/i })).toBeInTheDocument()
    expect(screen.getByDisplayValue('Jane Smith')).toBeInTheDocument()
    expect(screen.getByDisplayValue('jane@test.com')).toBeInTheDocument()
  })

  it('opens delete confirmation dialog before deleting employee', async () => {
    const user = userEvent.setup()
    globalThis.fetch = buildEmployeeFetchMock() as unknown as typeof fetch

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('Jane Smith')).toBeInTheDocument()
    })

    await user.click(screen.getAllByRole('button', { name: /delete/i })[0]!)

    expect(screen.getByRole('dialog', { name: /delete employee/i })).toBeInTheDocument()
    expect(screen.getByText(/are you sure/i)).toBeInTheDocument()
  })
})
