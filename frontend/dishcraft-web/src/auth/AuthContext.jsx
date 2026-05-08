import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { fetchMe, login as apiLogin, logout as apiLogout } from '../api/auth'
import { getAccessToken } from '../lib/tokens'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [me, setMe] = useState(null)
  const [loading, setLoading] = useState(true)

  async function refreshMe() {
    const token = getAccessToken()
    if (!token) {
      setMe(null)
      setLoading(false)
      return
    }
    try {
      const data = await fetchMe()
      setMe(data)
    } catch {
      setMe(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshMe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const value = useMemo(
    () => ({
      me,
      loading,
      isAuthed: !!me,
      async login(credentials) {
        await apiLogin(credentials)
        await refreshMe()
        toast.success('Welcome back!')
      },
      async logout() {
        await apiLogout()
        setMe(null)
        toast.success('Logged out.')
      },
      async reloadMe() {
        setLoading(true)
        await refreshMe()
      },
    }),
    [me, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

