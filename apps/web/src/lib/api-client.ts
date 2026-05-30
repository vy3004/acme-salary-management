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
