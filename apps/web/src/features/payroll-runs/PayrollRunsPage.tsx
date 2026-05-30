import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { createPayrollRun, type PayrollRun } from '../../lib/api-client'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'

type RunStatus = PayrollRun['status']

function statusTone(status: RunStatus): 'default' | 'warning' | 'success' | 'danger' {
  if (status === 'queued') return 'warning'
  if (status === 'running') return 'default'
  if (status === 'done') return 'success'
  return 'danger'
}

export function PayrollRunsPage() {
  const navigate = useNavigate()
  const [runs, setRuns] = useState<PayrollRun[]>([])

  const createMutation = useMutation({
    mutationFn: () => createPayrollRun({ periodMonth: 6, periodYear: 2030 }),
    onSuccess: (run) => setRuns((current) => [run, ...current]),
  })

  const summary = useMemo(() => ({
    total: runs.length,
    queued: runs.filter((r) => r.status === 'queued').length,
    running: runs.filter((r) => r.status === 'running').length,
    done: runs.filter((r) => r.status === 'done').length,
  }), [runs])

  return (
    <section>
      <header className="page-header">
        <h1>Payroll Runs</h1>
        <Button type="button" onClick={() => createMutation.mutate()}>
          {createMutation.isPending ? 'Creating...' : 'Create payroll run'}
        </Button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12, marginBottom: 16 }}>
        <Card><CardHeader><CardTitle>Total runs</CardTitle></CardHeader><CardContent><strong style={{ fontSize: 24 }}>{summary.total}</strong></CardContent></Card>
        <Card><CardHeader><CardTitle>Queue count</CardTitle></CardHeader><CardContent><strong style={{ fontSize: 24 }}>{summary.queued}</strong></CardContent></Card>
        <Card><CardHeader><CardTitle>Running</CardTitle></CardHeader><CardContent><strong style={{ fontSize: 24 }}>{summary.running}</strong></CardContent></Card>
        <Card><CardHeader><CardTitle>Done</CardTitle></CardHeader><CardContent><strong style={{ fontSize: 24 }}>{summary.done}</strong></CardContent></Card>
      </div>

      {createMutation.isError && <p style={{ color: '#b91c1c' }}>Error creating payroll run</p>}

      <Card>
        <CardHeader><CardTitle>Recent runs</CardTitle></CardHeader>
        <CardContent>
          {runs.length === 0 ? (
            <p style={{ margin: 0, color: '#6b7280' }}>No payroll runs yet. Create first run to start.</p>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
              {runs.map((run) => (
                <li key={run.id} style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ display: 'grid', gap: 4 }}>
                    <strong>{run.id}</strong>
                    <span style={{ color: '#6b7280', fontSize: 13 }}>Period {run.periodMonth}/{run.periodYear}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Badge tone={statusTone(run.status)}>{run.status}</Badge>
                    <Button type="button" variant="outline" onClick={() => navigate(`/payroll-runs/${run.id}`)}>
                      View details {run.id}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
