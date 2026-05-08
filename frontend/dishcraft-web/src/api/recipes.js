import { http } from './http'

export async function listCategories() {
  const res = await http.get('/categories/')
  return res.data
}

export async function listRecipes({ q, category, page } = {}) {
  const params = {}
  if (q) params.search = q
  if (category) params['category__slug'] = category
  if (page) params.page = page
  const res = await http.get('/recipes/', { params })
  return res.data
}

export async function getRecipe(id) {
  const res = await http.get(`/recipes/${id}/`)
  return res.data
}

export async function createRecipe(formData) {
  const res = await http.post('/recipes/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export async function updateRecipe(id, formData) {
  const res = await http.patch(`/recipes/${id}/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export async function deleteRecipe(id) {
  const res = await http.delete(`/recipes/${id}/`)
  return res.data
}

export async function favoriteRecipe(id) {
  const res = await http.post(`/recipes/${id}/favorite/`)
  return res.data
}

export async function unfavoriteRecipe(id) {
  const res = await http.post(`/recipes/${id}/unfavorite/`)
  return res.data
}

export async function rateRecipe(id, score) {
  const res = await http.post(`/recipes/${id}/rate/`, { score })
  return res.data
}

export async function listComments(id, page) {
  const res = await http.get(`/recipes/${id}/comments/`, { params: page ? { page } : {} })
  return res.data
}

export async function addComment(id, text) {
  const res = await http.post(`/recipes/${id}/comments/`, { text })
  return res.data
}

export async function listFavorites(page) {
  const res = await http.get('/favorites/', { params: page ? { page } : {} })
  return res.data
}

