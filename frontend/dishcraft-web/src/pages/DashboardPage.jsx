import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { listFavorites, listRecipes } from '../api/recipes'
import { useAuth } from '../auth/AuthContext'

export function DashboardPage() {
  const { me } = useAuth()
  const [stats, setStats] = useState({ recipes: 0, favorites: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const [recipes, favorites] = await Promise.all([listRecipes({ page: 1 }), listFavorites(1)])
        if (!alive) return
        setStats({ recipes: recipes.count || 0, favorites: favorites.count || 0 })
      } catch {
        toast.error('Failed to load dashboard.')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  return (
    <main className="container" style={{ padding: '22px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'baseline' }}>
        <div>
          <h2 style={{ margin: 0 }}>Dashboard</h2>
          <div className="muted" style={{ fontSize: 13 }}>
            Signed in as <b>{me?.username}</b> · role: <b>{me?.role}</b>
          </div>
        </div>
        {(me?.role === 'creator' || me?.role === 'admin') && (
          <Link className="btn btnPrimary" to="/recipes/new">
            Add recipe
          </Link>
        )}
      </div>

      <section className="grid" style={{ marginTop: 14, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <div className="card" style={{ padding: 14 }}>
          <div className="muted" style={{ fontSize: 12 }}>
            Total recipes
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: -0.5, marginTop: 4 }}>
            {loading ? '—' : stats.recipes}
          </div>
        </div>
        <div className="card" style={{ padding: 14 }}>
          <div className="muted" style={{ fontSize: 12 }}>
            Your favorites
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: -0.5, marginTop: 4 }}>
            {loading ? '—' : stats.favorites}
          </div>
        </div>
        <div className="card" style={{ padding: 14 }}>
          <div className="muted" style={{ fontSize: 12 }}>
            Quick actions
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            <Link className="btn" to="/recipes">
              Browse recipes
            </Link>
            <Link className="btn" to="/favorites">
              Favorites
            </Link>
          </div>
        </div>
      </section>

      <section className="card" style={{ padding: 16, marginTop: 14 }}>
        <div style={{ fontWeight: 800 }}>Tips</div>
        <ul className="muted" style={{ margin: '10px 0 0', paddingLeft: 18 }}>
          <li>Use the search bar to find recipes by ingredient.</li>
          <li>Creators can upload an image and add structured steps + ingredients.</li>
          <li>Rate recipes and leave comments to help the community.</li>
        </ul>
      </section>

      <style>{`@media (max-width: 900px) { 
        main section.grid { grid-template-columns: 1fr !important; }
      }`}</style>
    </main>
  )
}

