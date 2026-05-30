import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { createPayrollRun, type PayrollRun } from '../../lib/api-client'

export function PayrollRunsPage() {
  const navigate = useNavigate()
  const [runs, setRuns] = useState<PayrollRun[]>([])

  const createMutation = useMutation({
    mutationFn: () => createPayrollRun({ periodMonth: 6, periodYear: 2030 }),
    onSuccess: (run) => {
      setRuns((current) => [run, ...current])
    },
  })

  return (
    <section>
      <h1>Payroll Runs</h1>
      <button type="button" onClick={() => createMutation.mutate()}>
        Create payroll run
      </button>

      {createMutation.isError && <p>Error creating payroll run</p>}

      <ul>
        {runs.map((run) => (
          <li key={run.id}>
            <strong>{run.id}</strong> - <span>{run.status}</span>{' '}
            <button type="button" onClick={() => navigate(`/payroll-runs/${run.id}`)}>
              View details {run.id}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
