import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  addComment,
  favoriteRecipe,
  getRecipe,
  listComments,
  rateRecipe,
  unfavoriteRecipe,
} from '../api/recipes'
import { useAuth } from '../auth/AuthContext'
import { LoadingScreen } from '../components/LoadingScreen'

export function RecipeDetailsPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const { isAuthed, me } = useAuth()

  const [loading, setLoading] = useState(true)
  const [recipe, setRecipe] = useState(null)

  const [comments, setComments] = useState({ results: [], count: 0 })
  const [commentText, setCommentText] = useState('')
  const [commentsLoading, setCommentsLoading] = useState(false)

  const canEdit = useMemo(() => {
    if (!isAuthed || !recipe) return false
    return me?.role === 'admin' || recipe.author_username === me?.username
  }, [isAuthed, me?.role, me?.username, recipe])

  async function load() {
    setLoading(true)
    try {
      const data = await getRecipe(id)
      setRecipe(data)
    } catch {
      toast.error('Recipe not found.')
      nav('/recipes')
    } finally {
      setLoading(false)
    }
  }

  async function loadComments() {
    setCommentsLoading(true)
    try {
      const data = await listComments(id, 1)
      setComments(data)
    } catch {
      // optional
    } finally {
      setCommentsLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  useEffect(() => {
    loadComments()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (loading) return <LoadingScreen />
  if (!recipe) return null

  async function toggleFavorite() {
    if (!isAuthed) return nav('/login')
    try {
      if (recipe.is_favorited) {
        await unfavoriteRecipe(recipe.id)
        toast.success('Removed from favorites.')
      } else {
        await favoriteRecipe(recipe.id)
        toast.success('Saved to favorites.')
      }
      await load()
    } catch {
      toast.error('Could not update favorites.')
    }
  }

  async function onRate(score) {
    if (!isAuthed) return nav('/login')
    try {
      await rateRecipe(recipe.id, score)
      toast.success('Thanks for rating!')
      await load()
    } catch {
      toast.error('Rating failed.')
    }
  }

  async function onAddComment(e) {
    e.preventDefault()
    if (!isAuthed) return nav('/login')
    if (!commentText.trim()) return
    try {
      await addComment(recipe.id, commentText.trim())
      setCommentText('')
      toast.success('Comment added.')
      await loadComments()
    } catch {
      toast.error('Could not add comment.')
    }
  }

  return (
    <main className="container" style={{ padding: '22px 0' }}>
      <div className="muted" style={{ fontSize: 13 }}>
        <Link to="/recipes" className="muted">
          Recipes
        </Link>{' '}
        / {recipe.title}
      </div>

      <section className="card" style={{ marginTop: 10, overflow: 'hidden' }}>
        <div style={{ height: 280, background: 'rgba(255,255,255,0.03)' }}>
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
        <div style={{ padding: 18, display: 'grid', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 28 }}>{recipe.title}</h2>
              <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
                {recipe.category?.name || 'Uncategorized'} · by {recipe.author_username}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <button className="btn" type="button" onClick={toggleFavorite}>
                {recipe.is_favorited ? '♥ Favorited' : '♡ Favorite'}
              </button>
              {canEdit && (
                <Link className="btn btnPrimary" to={`/recipes/${recipe.id}/edit`}>
                  Edit
                </Link>
              )}
            </div>
          </div>

          <div className="muted" style={{ fontSize: 13 }}>
            Prep {recipe.prep_time_minutes} min · Cook {recipe.cook_time_minutes} min · ★{' '}
            {Number(recipe.avg_rating || 0).toFixed(1)} · ❤ {recipe.favorites_count || 0}
          </div>

          {recipe.description ? <p className="muted">{recipe.description}</p> : null}

          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', marginTop: 4, gap: 14 }}>
            <div className="card" style={{ padding: 14, boxShadow: 'none' }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>Ingredients</div>
              <div className="grid" style={{ gap: 8 }}>
                {recipe.ingredients?.length ? (
                  recipe.ingredients.map((i) => (
                    <div key={i.id} className="muted" style={{ fontSize: 14 }}>
                      {i.quantity ? `${i.quantity} ` : ''}
                      {i.unit ? `${i.unit} ` : ''}
                      {i.name}
                    </div>
                  ))
                ) : (
                  <div className="muted">No ingredients listed.</div>
                )}
              </div>
            </div>
            <div className="card" style={{ padding: 14, boxShadow: 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
                <div style={{ fontWeight: 700 }}>Your rating</div>
                <div className="muted" style={{ fontSize: 13 }}>
                  {recipe.my_rating ? `You rated: ${recipe.my_rating}/5` : 'Not rated yet'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    className="btn"
                    type="button"
                    onClick={() => onRate(s)}
                    style={{
                      borderColor: recipe.my_rating === s ? 'rgba(124,92,255,0.6)' : undefined,
                      background: recipe.my_rating === s ? 'rgba(124,92,255,0.12)' : undefined,
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 14, boxShadow: 'none' }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Steps</div>
            {recipe.steps?.length ? (
              <ol style={{ margin: 0, paddingLeft: 18 }}>
                {recipe.steps.map((s) => (
                  <li key={s.order} style={{ marginBottom: 8 }}>
                    <span className="muted">{s.text}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="muted">No steps yet.</div>
            )}
          </div>
        </div>
      </section>

      <section className="card" style={{ padding: 16, marginTop: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ fontWeight: 800 }}>Comments</div>
            <div className="muted" style={{ fontSize: 13 }}>
              {comments.count || 0} total
            </div>
          </div>
        </div>

        <form onSubmit={onAddComment} style={{ marginTop: 12, display: 'grid', gap: 10 }}>
          <textarea
            className="textarea"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder={isAuthed ? 'Write a comment…' : 'Login to comment…'}
            disabled={!isAuthed}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btnPrimary" type="submit" disabled={!isAuthed || !commentText.trim()}>
              Post comment
            </button>
          </div>
        </form>

        <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
          {commentsLoading ? (
            <div className="muted">Loading comments…</div>
          ) : comments.results?.length ? (
            comments.results.map((c) => (
              <div key={c.id} className="card" style={{ padding: 12, boxShadow: 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ fontWeight: 700 }}>{c.user_username}</div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {new Date(c.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="muted" style={{ marginTop: 6 }}>
                  {c.text}
                </div>
              </div>
            ))
          ) : (
            <div className="muted">No comments yet.</div>
          )}
        </div>
      </section>

      <style>{`@media (max-width: 800px) { 
        main section .grid { grid-template-columns: 1fr !important; }
      }`}</style>
    </main>
  )
}

