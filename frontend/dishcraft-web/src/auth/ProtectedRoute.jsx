import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { LoadingScreen } from '../components/LoadingScreen'

export function ProtectedRoute({ role }) {
  const { isAuthed, loading, me } = useAuth()
  if (loading) return <LoadingScreen />
  if (!isAuthed) return <Navigate to="/login" replace />
  if (role && me?.role !== role && me?.role !== 'admin') return <Navigate to="/" replace />
  return <Outlet />
}

