import './App.css'
import "./styles/statusBadges.css"
import { Route, Routes, Navigate  } from 'react-router'

import Dashboard from './pages/Dashboard/Dashboard'
import Register from './pages/Register/Register'



function App() {

  return (
    
    <Routes>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/register" element={ <Register /> } />
      <Route path="*" element={<h1>Page not found</h1>} />
    </Routes>

  )
}

export default App
