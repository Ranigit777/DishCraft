import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { listRecipes } from '../api/recipes'
import { RecipeCard } from '../components/RecipeCard'

export function HomePage() {
  const [loading, setLoading] = useState(true)
  const [recipes, setRecipes] = useState([])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const data = await listRecipes({ page: 1 })
        if (!alive) return
        setRecipes(data.results?.slice(0, 6) || [])
      } catch (e) {
        toast.error('Failed to load featured recipes.')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  return (
    <main className="container" style={{ padding: '26px 0 10px' }}>
      <section className="card" style={{ padding: 22, overflow: 'hidden' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.3fr 0.7fr',
            gap: 18,
            alignItems: 'center',
          }}
        >
          <div>
            <div
              className="muted"
              style={{ display: 'inline-flex', gap: 8, alignItems: 'center', marginBottom: 10 }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: 'linear-gradient(135deg, var(--primary), var(--primary-2))',
                }}
              />
              Smart Recipe Management Platform
            </div>
            <h1 style={{ margin: 0, fontSize: 42, lineHeight: 1.1, letterSpacing: -0.8 }}>
              Craft recipes, save favorites, and share flavors—beautifully.
            </h1>
            <p className="muted" style={{ marginTop: 10, maxWidth: 680 }}>
              DishCraft helps creators publish recipes with steps, ingredients, images, ratings, and comments. Users can
              search, filter by category, and keep a favorites collection.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
              <Link className="btn btnPrimary" to="/recipes">
                Explore recipes
              </Link>
              <Link className="btn" to="/signup">
                Create an account
              </Link>
            </div>
          </div>
          <div
            style={{
              borderRadius: 18,
              border: '1px solid rgba(255,255,255,0.10)',
              background:
                'radial-gradient(400px 200px at 30% 0%, rgba(124,92,255,0.35), transparent 55%), radial-gradient(300px 240px at 75% 20%, rgba(65,209,194,0.26), transparent 60%), rgba(255,255,255,0.02)',
              minHeight: 160,
              display: 'grid',
              placeItems: 'center',
              padding: 16,
              textAlign: 'center',
            }}
          >
            <div>
              <div style={{ fontWeight: 800, fontSize: 28, letterSpacing: -0.5 }}>Featured</div>
              <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>
                Recently added recipes
              </div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
          <h2 style={{ margin: '0 0 10px' }}>Featured Recipes</h2>
          <Link className="muted" to="/recipes">
            View all →
          </Link>
        </div>

        {loading ? (
          <div className="muted">Loading…</div>
        ) : recipes.length === 0 ? (
          <div className="muted">No recipes yet. Create one from the dashboard (creators/admin).</div>
        ) : (
          <div
            className="grid"
            style={{
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            }}
          >
            {recipes.map((r) => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </div>
        )}
      </section>

      <style>{`@media (max-width: 900px) { 
        main section .grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
      }
      @media (max-width: 620px) { 
        main section .grid { grid-template-columns: 1fr !important; }
        main section.card > div { grid-template-columns: 1fr !important; }
      }`}</style>
    </main>
  )
}

