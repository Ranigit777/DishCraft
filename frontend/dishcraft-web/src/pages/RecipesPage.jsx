import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useSearchParams } from 'react-router-dom'
import { listCategories, listRecipes } from '../api/recipes'
import { RecipeCard } from '../components/RecipeCard'

export function RecipesPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const page = Number(params.get('page') || 1)

  const [cats, setCats] = useState([])
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState({ results: [], count: 0, next: null, previous: null })

  const totalPages = useMemo(() => Math.max(1, Math.ceil((data.count || 0) / 12)), [data.count])

  useEffect(() => {
    ;(async () => {
      try {
        const d = await listCategories()
        setCats(d)
      } catch {
        // optional
      }
    })()
  }, [])

  useEffect(() => {
    let alive = true
    setLoading(true)
    ;(async () => {
      try {
        const d = await listRecipes({ q, category, page })
        if (!alive) return
        setData(d)
      } catch (e) {
        toast.error('Failed to load recipes.')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [q, category, page])

  function update(next) {
    setParams((prev) => {
      const p = new URLSearchParams(prev)
      Object.entries(next).forEach(([k, v]) => {
        if (!v) p.delete(k)
        else p.set(k, String(v))
      })
      if (next.q !== undefined || next.category !== undefined) p.set('page', '1')
      return p
    })
  }

  return (
    <main className="container" style={{ padding: '22px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0 }}>Recipes</h2>
          <div className="muted" style={{ fontSize: 13 }}>
            Search by name or ingredients. Filter by category.
          </div>
        </div>
        <Link className="btn btnPrimary" to="/recipes/new">
          Add recipe
        </Link>
      </div>

      <section className="card" style={{ padding: 14, marginTop: 14 }}>
        <div className="grid" style={{ gridTemplateColumns: '2fr 1fr 120px', alignItems: 'end' }}>
          <label style={{ display: 'grid', gap: 6 }}>
            <div className="muted" style={{ fontSize: 12 }}>
              Search
            </div>
            <input
              className="input"
              value={q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder="e.g. pasta, garlic, chicken…"
            />
          </label>
          <label style={{ display: 'grid', gap: 6 }}>
            <div className="muted" style={{ fontSize: 12 }}>
              Category
            </div>
            <select className="select" value={category} onChange={(e) => update({ category: e.target.value })}>
              <option value="">All</option>
              {cats.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <button className="btn" type="button" onClick={() => setParams({})}>
            Reset
          </button>
        </div>
      </section>

      <section style={{ marginTop: 14 }}>
        {loading ? (
          <div className="muted">Loading…</div>
        ) : data.results?.length ? (
          <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {data.results.map((r) => (
              <RecipeCard key={r.id} recipe={r} />
            ))}
          </div>
        ) : (
          <div className="muted">No matches.</div>
        )}
      </section>

      <footer style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, gap: 10, flexWrap: 'wrap' }}>
        <div className="muted" style={{ fontSize: 13 }}>
          Page {page} of {totalPages} · {data.count || 0} recipes
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" type="button" disabled={page <= 1} onClick={() => update({ page: page - 1 })}>
            Prev
          </button>
          <button
            className="btn"
            type="button"
            disabled={page >= totalPages}
            onClick={() => update({ page: page + 1 })}
          >
            Next
          </button>
        </div>
      </footer>

      <style>{`@media (max-width: 900px) { 
        main section .grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
      }
      @media (max-width: 620px) { 
        main section .grid { grid-template-columns: 1fr !important; }
      }`}</style>
    </main>
  )
}

