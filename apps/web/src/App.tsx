import { Navigate, Route, Routes } from 'react-router-dom'
import { EmployeesPage } from './features/employees/EmployeesPage'
import { PayrollRunsPage } from './features/payroll-runs/PayrollRunsPage'
import { PayrollRunDetailPage } from './features/payroll-runs/PayrollRunDetailPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/employees" replace />} />
      <Route path="/employees" element={<EmployeesPage />} />
      <Route path="/payroll-runs" element={<PayrollRunsPage />} />
      <Route path="/payroll-runs/:runId" element={<PayrollRunDetailPage />} />
    </Routes>
  )
}

export default App
