import { http } from './http'
import { clearTokens, setTokens } from '../lib/tokens'

export async function signup(payload) {
  const res = await http.post('/accounts/signup/', payload)
  return res.data
}

export async function login({ username, password }) {
  const res = await http.post('/auth/token/', { username, password })
  setTokens({ access: res.data.access, refresh: res.data.refresh })
  return res.data
}

export async function logout() {
  try {
    await http.post('/accounts/logout/')
  } finally {
    clearTokens()
  }
}

export async function fetchMe() {
  const res = await http.get('/accounts/me/')
  return res.data
}

export async function updateMe(payload) {
  const res = await http.patch('/accounts/me/', payload)
  return res.data
}

