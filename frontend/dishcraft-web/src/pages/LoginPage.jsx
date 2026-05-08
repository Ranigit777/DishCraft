import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function LoginPage() {
  const nav = useNavigate()
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await login({ username, password })
      nav('/dashboard')
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Login failed.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container" style={{ padding: '30px 0' }}>
      <div className="card" style={{ padding: 18, maxWidth: 520, margin: '0 auto' }}>
        <h2 style={{ margin: 0 }}>Login</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Use your DishCraft account to access protected features.
        </p>

        <form onSubmit={onSubmit} style={{ marginTop: 14, display: 'grid', gap: 12 }}>
          <label style={{ display: 'grid', gap: 6 }}>
            <div className="muted" style={{ fontSize: 12 }}>
              Username
            </div>
            <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </label>

          <label style={{ display: 'grid', gap: 6 }}>
            <div className="muted" style={{ fontSize: 12 }}>
              Password
            </div>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button className="btn btnPrimary" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Login'}
          </button>
        </form>

        <div className="muted" style={{ marginTop: 12, fontSize: 13 }}>
          New here? <Link to="/signup" style={{ color: 'var(--primary)' }}>Create an account</Link>
        </div>
      </div>
    </main>
  )
}

