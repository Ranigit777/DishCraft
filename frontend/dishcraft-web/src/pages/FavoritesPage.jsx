import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { listFavorites } from '../api/recipes'
import { RecipeCard } from '../components/RecipeCard'

export function FavoritesPage() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState({ results: [], count: 0 })

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const d = await listFavorites(1)
        if (!alive) return
        setData(d)
      } catch {
        toast.error('Failed to load favorites.')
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
      <h2 style={{ margin: 0 }}>Favorites</h2>
      <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
        Your saved recipes.
      </div>

      <section style={{ marginTop: 14 }}>
        {loading ? (
          <div className="muted">Loading…</div>
        ) : data.results?.length ? (
          <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {data.results.map((f) => (
              <RecipeCard key={f.id} recipe={f.recipe} />
            ))}
          </div>
        ) : (
          <div className="muted">No favorites yet.</div>
        )}
      </section>

      <style>{`@media (max-width: 900px) { 
        main section .grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
      }
      @media (max-width: 620px) { 
        main section .grid { grid-template-columns: 1fr !important; }
      }`}</style>
    </main>
  )
}

