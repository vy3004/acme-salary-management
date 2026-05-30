import { Navigate, Route, Routes } from 'react-router-dom'
import { EmployeesPage } from './features/employees/EmployeesPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/employees" replace />} />
      <Route path="/employees" element={<EmployeesPage />} />
    </Routes>
  )
}

export default App
