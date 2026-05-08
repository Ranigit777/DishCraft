import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function Navbar() {
  const { isAuthed, me, logout } = useAuth()
  const nav = useNavigate()

  async function onLogout() {
    await logout()
    nav('/')
  }

  const itemStyle = ({ isActive }) => ({
    padding: '10px 12px',
    borderRadius: 12,
    border: `1px solid ${isActive ? 'rgba(124, 92, 255, 0.45)' : 'transparent'}`,
    background: isActive ? 'rgba(124, 92, 255, 0.12)' : 'transparent',
  })

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 20, backdropFilter: 'blur(12px)' }}>
      <div
        style={{
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          background: 'rgba(11, 15, 20, 0.6)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 0',
            gap: 16,
          }}
        >
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 12,
                background: 'linear-gradient(135deg, rgba(124,92,255,0.8), rgba(65,209,194,0.8))',
                boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
              }}
            />
            <div style={{ lineHeight: 1.1 }}>
              <div style={{ fontWeight: 700, letterSpacing: 0.2 }}>DishCraft</div>
              <div className="muted" style={{ fontSize: 12 }}>
                Smart Recipe Platform
              </div>
            </div>
          </Link>

          <nav style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <NavLink to="/recipes" style={itemStyle}>
              Recipes
            </NavLink>
            {isAuthed && (
              <>
                <NavLink to="/favorites" style={itemStyle}>
                  Favorites
                </NavLink>
                <NavLink to="/dashboard" style={itemStyle}>
                  Dashboard
                </NavLink>
              </>
            )}
          </nav>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {!isAuthed ? (
              <>
                <Link className="btn" to="/login">
                  Login
                </Link>
                <Link className="btn btnPrimary" to="/signup">
                  Sign up
                </Link>
              </>
            ) : (
              <>
                <Link className="btn" to="/profile">
                  {me?.username}
                </Link>
                <button className="btn btnDanger" onClick={onLogout} type="button">
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

