import axios from 'axios'
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from '../lib/tokens'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

export const http = axios.create({
  baseURL: API_BASE,
})

http.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let refreshing = null

http.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config
    const status = err?.response?.status
    if (status !== 401 || !original || original._retry) throw err

    const refresh = getRefreshToken()
    if (!refresh) {
      clearTokens()
      throw err
    }

    original._retry = true

    refreshing =
      refreshing ||
      axios.post(`${API_BASE}/auth/token/refresh/`, { refresh }).then((r) => {
        setTokens({ access: r.data.access })
        return r.data.access
      })

    try {
      const newAccess = await refreshing
      refreshing = null
      original.headers = original.headers || {}
      original.headers.Authorization = `Bearer ${newAccess}`
      return await axios(original)
    } catch (e) {
      refreshing = null
      clearTokens()
      throw e
    }
  },
)

