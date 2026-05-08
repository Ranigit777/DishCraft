import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { updateMe } from '../api/auth'
import { useAuth } from '../auth/AuthContext'

export function ProfilePage() {
  const { me, reloadMe } = useAuth()
  const [bio, setBio] = useState(me?.bio || '')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setBio(me?.bio || '')
  }, [me?.bio])

  async function onSave() {
    setLoading(true)
    try {
      await updateMe({ bio })
      await reloadMe()
      toast.success('Profile updated.')
    } catch {
      toast.error('Could not update profile.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container" style={{ padding: '22px 0' }}>
      <h2 style={{ margin: 0 }}>Profile</h2>
      <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
        {me?.username} · {me?.email} · role: <b>{me?.role}</b>
      </div>

      <section className="card" style={{ padding: 16, marginTop: 14, maxWidth: 720 }}>
        <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
          Bio
        </div>
        <textarea className="textarea" value={bio} onChange={(e) => setBio(e.target.value)} />
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
          <button className="btn btnPrimary" type="button" onClick={onSave} disabled={loading}>
            {loading ? 'Saving…' : 'Save'}
          </button>
        </div>
      </section>
    </main>
  )
}

