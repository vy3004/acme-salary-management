import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { DataTable } from '../../components/DataTable'
import { fetchEmployees } from '../../lib/api-client'

export function EmployeesPage() {
  const [page, setPage] = useState(1)
  const [size] = useState(20)
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'baseSalary'>('name')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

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

  if (isLoading) {
    return <div>Loading employees...</div>
  }

  if (isError) {
    return (
      <div>
        <p>Error loading employees</p>
        <button type="button" onClick={() => void refetch()}>
          Retry
        </button>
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

  return (
    <section>
      <header className="page-header">
        <h1>Employees</h1>
        <button type="button">Add employee</button>
      </header>

      <div className="toolbar">
        <input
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
                <button type="button">Edit</button>
                <button type="button">Delete</button>
              </td>
            </tr>
          )
        })}
      </DataTable>

      <footer className="pagination">
        <button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
          Prev
        </button>
        <span>
          Page {data.meta.page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => setPage((current) => current + 1)}
        >
          Next
        </button>
      </footer>
    </section>
  )
}
