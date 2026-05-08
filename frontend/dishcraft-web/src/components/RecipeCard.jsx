import { Link } from 'react-router-dom'

export function RecipeCard({ recipe }) {
  return (
    <Link
      to={`/recipes/${recipe.id}`}
      className="card"
      style={{
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 240,
        transition: 'transform 0.12s ease, border-color 0.12s ease',
      }}
    >
      <div style={{ height: 140, background: 'rgba(255,255,255,0.03)' }}>
        {recipe.image ? (
          <img
            src={recipe.image}
            alt={recipe.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <div style={{ height: '100%', display: 'grid', placeItems: 'center' }} className="muted">
            No image
          </div>
        )}
      </div>
      <div style={{ padding: 14, display: 'grid', gap: 6 }}>
        <div style={{ fontWeight: 700, letterSpacing: 0.2 }}>{recipe.title}</div>
        <div className="muted" style={{ fontSize: 13 }}>
          {recipe.category?.name || 'Uncategorized'} · {recipe.prep_time_minutes + recipe.cook_time_minutes} min ·{' '}
          ★ {Number(recipe.avg_rating || 0).toFixed(1)} · ❤ {recipe.favorites_count || 0}
        </div>
        {recipe.description ? (
          <div className="muted" style={{ fontSize: 13 }}>
            {recipe.description.length > 90 ? recipe.description.slice(0, 90) + '…' : recipe.description}
          </div>
        ) : null}
      </div>
    </Link>
  )
}

