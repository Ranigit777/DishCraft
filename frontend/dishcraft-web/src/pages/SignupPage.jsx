import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import { signup } from '../api/auth'

export function SignupPage() {
  const nav = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('user')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await signup({ username, email, password, role })
      toast.success('Account created. Please login.')
      nav('/login')
    } catch (err) {
      const data = err?.response?.data
      const msg =
        (typeof data === 'string' && data) ||
        data?.detail ||
        (data && JSON.stringify(data)) ||
        'Signup failed.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container" style={{ padding: '30px 0' }}>
      <div className="card" style={{ padding: 18, maxWidth: 560, margin: '0 auto' }}>
        <h2 style={{ margin: 0 }}>Sign up</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Choose a role. Creators can publish recipes. Admin is reserved for staff.
        </p>

        <form onSubmit={onSubmit} style={{ marginTop: 14, display: 'grid', gap: 12 }}>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <label style={{ display: 'grid', gap: 6 }}>
              <div className="muted" style={{ fontSize: 12 }}>
                Username
              </div>
              <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} required />
            </label>
            <label style={{ display: 'grid', gap: 6 }}>
              <div className="muted" style={{ fontSize: 12 }}>
                Email
              </div>
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
          </div>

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

          <label style={{ display: 'grid', gap: 6 }}>
            <div className="muted" style={{ fontSize: 12 }}>
              Role
            </div>
            <select className="select" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="user">Normal User</option>
              <option value="creator">Recipe Creator</option>
            </select>
          </label>

          <button className="btn btnPrimary" type="submit" disabled={loading}>
            {loading ? 'Creating…' : 'Create account'}
          </button>
        </form>

        <div className="muted" style={{ marginTop: 12, fontSize: 13 }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)' }}>Login</Link>
        </div>

        <style>{`@media (max-width: 620px) { form .grid { grid-template-columns: 1fr !important; } }`}</style>
      </div>
    </main>
  )
}

