import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './AuthContext'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import ListPage from './pages/ListPage'

function Protected({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="center">Loading...</p>
  return user ? children : <Navigate to="/login" replace />
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="center">Loading...</p>
  return user ? <Navigate to="/" replace /> : children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><AuthPage key="login" mode="login" /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><AuthPage key="register" mode="register" /></GuestOnly>} />
      <Route path="/" element={<Protected><Dashboard /></Protected>} />
      <Route path="/lists/:id" element={<Protected><ListPage /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
