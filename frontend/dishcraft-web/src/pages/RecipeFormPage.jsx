import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createRecipe, deleteRecipe, getRecipe, listCategories, updateRecipe } from '../api/recipes'
import { useAuth } from '../auth/AuthContext'
import { LoadingScreen } from '../components/LoadingScreen'

function emptyIngredient() {
  return { name: '', quantity: '', unit: '' }
}

function emptyStep(order) {
  return { order, text: '' }
}

export function RecipeFormPage({ mode }) {
  const { id } = useParams()
  const nav = useNavigate()
  const { me } = useAuth()

  const isEdit = mode === 'edit'
  const [loading, setLoading] = useState(isEdit)
  const [cats, setCats] = useState([])

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [prep, setPrep] = useState(0)
  const [cook, setCook] = useState(0)
  const [image, setImage] = useState(null)
  const [ingredients, setIngredients] = useState([emptyIngredient()])
  const [steps, setSteps] = useState([emptyStep(1)])
  const [saving, setSaving] = useState(false)

  const canEdit = useMemo(() => me?.role === 'admin' || me?.role === 'creator', [me?.role])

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
    if (!isEdit) return
    let alive = true
    ;(async () => {
      setLoading(true)
      try {
        const r = await getRecipe(id)
        if (!alive) return
        setTitle(r.title || '')
        setDescription(r.description || '')
        setCategory(r.category?.slug || '')
        setPrep(r.prep_time_minutes || 0)
        setCook(r.cook_time_minutes || 0)
        setIngredients(
          r.ingredients?.length
            ? r.ingredients.map((i) => ({ name: i.name || '', quantity: i.quantity || '', unit: i.unit || '' }))
            : [emptyIngredient()],
        )
        setSteps(r.steps?.length ? r.steps.map((s) => ({ order: s.order, text: s.text })) : [emptyStep(1)])
      } catch {
        toast.error('Could not load recipe.')
        nav('/recipes')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [id, isEdit, nav])

  if (!canEdit) return <LoadingScreen label="Checking permissions…" />
  if (loading) return <LoadingScreen />

  function addIngredientRow() {
    setIngredients((prev) => [...prev, emptyIngredient()])
  }

  function removeIngredientRow(idx) {
    setIngredients((prev) => prev.filter((_, i) => i !== idx))
  }

  function addStepRow() {
    setSteps((prev) => [...prev, emptyStep(prev.length + 1)])
  }

  function removeStepRow(idx) {
    setSteps((prev) => {
      const next = prev.filter((_, i) => i !== idx)
      return next.map((s, i) => ({ ...s, order: i + 1 }))
    })
  }

  async function onSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const cleanIngredients = ingredients
        .map((i) => ({ ...i, name: i.name.trim() }))
        .filter((i) => i.name)
      const cleanSteps = steps.map((s, idx) => ({ order: idx + 1, text: (s.text || '').trim() })).filter((s) => s.text)

      const fd = new FormData()
      fd.set('title', title)
      fd.set('description', description)
      fd.set('prep_time_minutes', String(prep || 0))
      fd.set('cook_time_minutes', String(cook || 0))
      fd.set('category_slug', category || '')
      fd.set('ingredients', JSON.stringify(cleanIngredients))
      fd.set('steps', JSON.stringify(cleanSteps))
      if (image) fd.set('image', image)

      if (isEdit) {
        await updateRecipe(id, fd)
        toast.success('Recipe updated.')
        nav(`/recipes/${id}`)
      } else {
        const created = await createRecipe(fd)
        toast.success('Recipe created.')
        nav(`/recipes/${created.id}`)
      }
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Save failed.'
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  async function onDelete() {
    if (!isEdit) return
    if (!confirm('Delete this recipe?')) return
    try {
      await deleteRecipe(id)
      toast.success('Recipe deleted.')
      nav('/recipes')
    } catch {
      toast.error('Delete failed.')
    }
  }

  return (
    <main className="container" style={{ padding: '22px 0' }}>
      <div className="muted" style={{ fontSize: 13 }}>
        <Link to="/recipes" className="muted">
          Recipes
        </Link>{' '}
        / {isEdit ? 'Edit recipe' : 'Add recipe'}
      </div>
      <h2 style={{ margin: '8px 0 0' }}>{isEdit ? 'Edit Recipe' : 'Add Recipe'}</h2>
      <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
        Images, ingredients and steps are supported. Ingredients/steps are stored as structured data.
      </div>

      <form onSubmit={onSubmit} className="card" style={{ padding: 16, marginTop: 14, display: 'grid', gap: 14 }}>
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label style={{ display: 'grid', gap: 6 }}>
            <div className="muted" style={{ fontSize: 12 }}>
              Title
            </div>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label style={{ display: 'grid', gap: 6 }}>
            <div className="muted" style={{ fontSize: 12 }}>
              Category
            </div>
            <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Uncategorized</option>
              {cats.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label style={{ display: 'grid', gap: 6 }}>
          <div className="muted" style={{ fontSize: 12 }}>
            Description
          </div>
          <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>

        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          <label style={{ display: 'grid', gap: 6 }}>
            <div className="muted" style={{ fontSize: 12 }}>
              Prep minutes
            </div>
            <input className="input" type="number" min="0" value={prep} onChange={(e) => setPrep(Number(e.target.value))} />
          </label>
          <label style={{ display: 'grid', gap: 6 }}>
            <div className="muted" style={{ fontSize: 12 }}>
              Cook minutes
            </div>
            <input className="input" type="number" min="0" value={cook} onChange={(e) => setCook(Number(e.target.value))} />
          </label>
          <label style={{ display: 'grid', gap: 6 }}>
            <div className="muted" style={{ fontSize: 12 }}>
              Image
            </div>
            <input className="input" type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} />
          </label>
        </div>

        <div className="card" style={{ padding: 14, boxShadow: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div style={{ fontWeight: 800 }}>Ingredients</div>
            <button className="btn" type="button" onClick={addIngredientRow}>
              + Add
            </button>
          </div>
          <div style={{ marginTop: 10, display: 'grid', gap: 10 }}>
            {ingredients.map((ing, idx) => (
              <div key={idx} className="grid" style={{ gridTemplateColumns: '2fr 1fr 1fr 90px', gap: 10 }}>
                <input
                  className="input"
                  placeholder="Ingredient name"
                  value={ing.name}
                  onChange={(e) =>
                    setIngredients((prev) => prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
                  }
                />
                <input
                  className="input"
                  placeholder="Qty"
                  value={ing.quantity}
                  onChange={(e) =>
                    setIngredients((prev) => prev.map((x, i) => (i === idx ? { ...x, quantity: e.target.value } : x)))
                  }
                />
                <input
                  className="input"
                  placeholder="Unit"
                  value={ing.unit}
                  onChange={(e) =>
                    setIngredients((prev) => prev.map((x, i) => (i === idx ? { ...x, unit: e.target.value } : x)))
                  }
                />
                <button className="btn btnDanger" type="button" onClick={() => removeIngredientRow(idx)} disabled={ingredients.length <= 1}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: 14, boxShadow: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div style={{ fontWeight: 800 }}>Steps</div>
            <button className="btn" type="button" onClick={addStepRow}>
              + Add
            </button>
          </div>
          <div style={{ marginTop: 10, display: 'grid', gap: 10 }}>
            {steps.map((s, idx) => (
              <div key={idx} className="grid" style={{ gridTemplateColumns: '70px 1fr 110px', gap: 10 }}>
                <input className="input" value={idx + 1} readOnly />
                <input
                  className="input"
                  placeholder="Describe this step…"
                  value={s.text}
                  onChange={(e) =>
                    setSteps((prev) => prev.map((x, i) => (i === idx ? { ...x, text: e.target.value } : x)))
                  }
                />
                <button className="btn btnDanger" type="button" onClick={() => removeStepRow(idx)} disabled={steps.length <= 1}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          {isEdit ? (
            <button className="btn btnDanger" type="button" onClick={onDelete}>
              Delete recipe
            </button>
          ) : (
            <span />
          )}
          <button className="btn btnPrimary" type="submit" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create recipe'}
          </button>
        </div>
      </form>

      <style>{`@media (max-width: 720px) { 
        form > .grid { grid-template-columns: 1fr !important; }
      }`}</style>
    </main>
  )
}

