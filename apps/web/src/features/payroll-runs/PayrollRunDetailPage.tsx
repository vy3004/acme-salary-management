import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchPayrollRun } from '../../lib/api-client'

export function PayrollRunDetailPage() {
  const { runId } = useParams<{ runId: string }>()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['payroll-run-detail', runId],
    queryFn: () => fetchPayrollRun(runId ?? ''),
    refetchInterval: 3000,
    enabled: !!runId,
  })

  if (!runId) return <p>No run ID</p>
  if (isLoading) return <p>Loading detail...</p>
  if (isError || !data) return <p>Error loading detail</p>

  return (
    <section aria-label="Payroll run detail">
      <h2>Payroll Run {data.id}</h2>
      <p>Status: {data.status}</p>
      <p>Period: {data.periodMonth}/{data.periodYear}</p>
    </section>
  )
}
