import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DataTable } from '../../components/DataTable'
import {
  createEmployee,
  deleteEmployee,
  fetchEmployees,
  updateEmployee,
  type Employee,
  type EmployeeCreateInput,
} from '../../lib/api-client'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'

type EmployeeFormState = {
  name: string
  email: string
  department: string
  baseSalary: string
  currency: string
}

const initialForm: EmployeeFormState = {
  name: '',
  email: '',
  department: 'Engineering',
  baseSalary: '',
  currency: 'USD',
}

export function EmployeesPage() {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [size] = useState(20)
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'baseSalary'>('name')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  const [isCreateOpen, setCreateOpen] = useState(false)
  const [isEditOpen, setEditOpen] = useState(false)
  const [isDeleteOpen, setDeleteOpen] = useState(false)
  const [form, setForm] = useState<EmployeeFormState>(initialForm)
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)

  const queryParams = useMemo(
    () => ({
      page,
      size,
      search: search.trim() || undefined,
      department: department || undefined,
      sortBy,
      sortOrder,
    }),
    [page, size, search, department, sortBy, sortOrder],
  )

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['employees', queryParams],
    queryFn: () => fetchEmployees(queryParams),
  })

  const createMutation = useMutation({
    mutationFn: (payload: EmployeeCreateInput) => createEmployee(payload),
    onSuccess: async () => {
      setCreateOpen(false)
      setForm(initialForm)
      await queryClient.invalidateQueries({ queryKey: ['employees'] })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ employeeId, payload }: { employeeId: string; payload: { name: string; department: string; expectedVersion: number } }) =>
      updateEmployee(employeeId, payload),
    onSuccess: async () => {
      setEditOpen(false)
      setSelectedEmployee(null)
      await queryClient.invalidateQueries({ queryKey: ['employees'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (employeeId: string) => deleteEmployee(employeeId),
    onSuccess: async () => {
      setDeleteOpen(false)
      setSelectedEmployee(null)
      await queryClient.invalidateQueries({ queryKey: ['employees'] })
    },
  })

  if (isLoading) {
    return <div>Loading employees...</div>
  }

  if (isError) {
    return (
      <div>
        <p>Error loading employees</p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          Retry
        </Button>
      </div>
    )
  }

  if (!data || data.data.length === 0) {
    return (
      <div>
        <h1>Employees</h1>
        <p>No employees found</p>
      </div>
    )
  }

  const totalPages = Math.max(1, Math.ceil(data.meta.total / data.meta.size))

  function openCreateDialog() {
    setForm(initialForm)
    setCreateOpen(true)
  }

  function openEditDialog(employee: Employee) {
    setSelectedEmployee(employee)
    setForm({
      name: employee.name,
      email: employee.email,
      department: employee.department,
      baseSalary: String(employee.baseSalary),
      currency: employee.currency,
    })
    setEditOpen(true)
  }

  function openDeleteDialog(employee: Employee) {
    setSelectedEmployee(employee)
    setDeleteOpen(true)
  }

  function handleFormChange<K extends keyof EmployeeFormState>(field: K, value: EmployeeFormState[K]) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleCreateSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    await createMutation.mutateAsync({
      name: form.name,
      email: form.email,
      department: form.department,
      baseSalary: Number(form.baseSalary),
      currency: form.currency,
    })
  }

  async function handleEditSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedEmployee) return

    await updateMutation.mutateAsync({
      employeeId: selectedEmployee.id,
      payload: {
        name: form.name,
        department: form.department,
        expectedVersion: selectedEmployee.version,
      },
    })
  }

  async function handleDeleteConfirm() {
    if (!selectedEmployee) return
    await deleteMutation.mutateAsync(selectedEmployee.id)
  }

  return (
    <section>
      <header className="page-header">
        <h1>Employees</h1>
        <Button type="button" onClick={openCreateDialog}>
          Add employee
        </Button>
      </header>

      <div className="toolbar">
        <Input
          aria-label="Search"
          placeholder="Search by name"
          value={search}
          onChange={(event) => {
            setPage(1)
            setSearch(event.target.value)
          }}
        />

        <select
          aria-label="Department"
          value={department}
          onChange={(event) => {
            setPage(1)
            setDepartment(event.target.value)
          }}
        >
          <option value="">All departments</option>
          <option value="Engineering">Engineering</option>
          <option value="Marketing">Marketing</option>
        </select>

        <select
          aria-label="Sort by"
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value as 'name' | 'baseSalary')}
        >
          <option value="name">Name</option>
          <option value="baseSalary">Salary</option>
        </select>

        <select
          aria-label="Sort order"
          value={sortOrder}
          onChange={(event) => setSortOrder(event.target.value as 'asc' | 'desc')}
        >
          <option value="asc">Asc</option>
          <option value="desc">Desc</option>
        </select>
      </div>

      <DataTable
        headers={[
          'Name',
          'Email',
          'Department',
          'Country',
          'Gross Salary',
          'Tax %',
          'Net Salary',
          'Actions',
        ]}
      >
        {data.data.map((emp) => {
          const netSalary = emp.baseSalary * (1 - emp.taxPercentage / 100)

          return (
            <tr key={emp.id}>
              <td>{emp.name}</td>
              <td>{emp.email}</td>
              <td>{emp.department}</td>
              <td>{emp.country}</td>
              <td>{emp.baseSalary}</td>
              <td>{emp.taxPercentage}</td>
              <td>{Math.round(netSalary)}</td>
              <td>
                <Button type="button" size="sm" variant="outline" onClick={() => openEditDialog(emp)}>
                  Edit
                </Button>{' '}
                <Button type="button" size="sm" variant="destructive" onClick={() => openDeleteDialog(emp)}>
                  Delete
                </Button>
              </td>
            </tr>
          )
        })}
      </DataTable>

      <footer className="pagination">
        <Button type="button" variant="outline" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
          Prev
        </Button>
        <span>
          Page {data.meta.page} / {totalPages}
        </span>
        <Button
          type="button"
          variant="outline"
          disabled={page >= totalPages}
          onClick={() => setPage((current) => current + 1)}
        >
          Next
        </Button>
      </footer>

      {isCreateOpen && (
        <div role="dialog" aria-label="Add employee">
          <h2>Add employee</h2>
          <form onSubmit={(event) => void handleCreateSubmit(event)}>
            <div>
              <Label htmlFor="create-name">Name</Label>
              <Input id="create-name" value={form.name} onChange={(event) => handleFormChange('name', event.target.value)} required />
            </div>
            <div>
              <Label htmlFor="create-email">Email</Label>
              <Input id="create-email" type="email" value={form.email} onChange={(event) => handleFormChange('email', event.target.value)} required />
            </div>
            <div>
              <Label htmlFor="create-department">Department</Label>
              <Input id="create-department" value={form.department} onChange={(event) => handleFormChange('department', event.target.value)} required />
            </div>
            <div>
              <Label htmlFor="create-salary">Base salary</Label>
              <Input id="create-salary" type="number" value={form.baseSalary} onChange={(event) => handleFormChange('baseSalary', event.target.value)} required />
            </div>
            <div>
              <Label htmlFor="create-currency">Currency</Label>
              <Input id="create-currency" value={form.currency} onChange={(event) => handleFormChange('currency', event.target.value)} required />
            </div>
            <div style={{ marginTop: 12, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                Save
              </Button>
            </div>
          </form>
        </div>
      )}

      {isEditOpen && selectedEmployee && (
        <div role="dialog" aria-label="Edit employee">
          <h2>Edit employee</h2>
          <form onSubmit={(event) => void handleEditSubmit(event)}>
            <div>
              <Label htmlFor="edit-name">Name</Label>
              <Input id="edit-name" value={form.name} onChange={(event) => handleFormChange('name', event.target.value)} required />
            </div>
            <div>
              <Label htmlFor="edit-email">Email</Label>
              <Input id="edit-email" type="email" value={form.email} disabled />
            </div>
            <div>
              <Label htmlFor="edit-department">Department</Label>
              <Input id="edit-department" value={form.department} onChange={(event) => handleFormChange('department', event.target.value)} required />
            </div>
            <div style={{ marginTop: 12, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateMutation.isPending}>
                Save
              </Button>
            </div>
          </form>
        </div>
      )}

      {isDeleteOpen && selectedEmployee && (
        <div role="dialog" aria-label="Delete employee">
          <h2>Delete employee</h2>
          <p>Are you sure you want to delete {selectedEmployee.name}?</p>
          <div style={{ marginTop: 12, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button type="button" variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={() => void handleDeleteConfirm()} disabled={deleteMutation.isPending}>
              Delete
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
