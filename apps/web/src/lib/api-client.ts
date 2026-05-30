export type Employee = {
  id: string
  name: string
  email: string
  department: string
  country: string
  baseSalary: number
  currency: string
  taxPercentage: number
  version: number
}

export type EmployeeListResponse = {
  data: Employee[]
  meta: {
    page: number
    size: number
    total: number
  }
}

export async function fetchEmployees(params: {
  page: number
  size: number
  search?: string
  department?: string
  sortBy?: 'name' | 'baseSalary'
  sortOrder?: 'asc' | 'desc'
}): Promise<EmployeeListResponse> {
  const searchParams = new URLSearchParams()
  searchParams.set('page', String(params.page))
  searchParams.set('size', String(params.size))

  if (params.search) searchParams.set('search', params.search)
  if (params.department) searchParams.set('department', params.department)
  if (params.sortBy) searchParams.set('sortBy', params.sortBy)
  if (params.sortOrder) searchParams.set('sortOrder', params.sortOrder)

  const response = await fetch(`/api/employees?${searchParams.toString()}`)
  if (!response.ok) {
    throw new Error('Failed to fetch employees')
  }

  return response.json() as Promise<EmployeeListResponse>
}


export type PayrollRun = {
  id: string
  periodMonth: number
  periodYear: number
  status: 'queued' | 'running' | 'done' | 'failed'
}

export async function createPayrollRun(input: { periodMonth: number; periodYear: number }): Promise<PayrollRun> {
  const response = await fetch('/api/payroll-runs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    throw new Error('Failed to create payroll run')
  }

  return response.json() as Promise<PayrollRun>
}

export async function fetchPayrollRun(runId: string): Promise<PayrollRun> {
  const response = await fetch(`/api/payroll-runs/${runId}`)

  if (!response.ok) {
    throw new Error('Failed to fetch payroll run detail')
  }

  return response.json() as Promise<PayrollRun>
}
