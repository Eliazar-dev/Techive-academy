import { useState, useEffect } from 'react'
import { useAuth } from '../lib/auth'
import { api } from '../lib/api'
import { ArrowLeft, Save, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Profile() {
  const { user } = useAuth()
  const [form, setForm] = useState({ first_name: '', last_name: '', phone: '' })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  useEffect(() => {
    if (user) {
      setForm({ first_name: user.first_name || '', last_name: user.last_name || '', phone: user.phone || '' })
    }
  }, [user])

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    setMsg('')
    try {
      await api('/academy/me/', { method: 'PATCH', body: form })
      setMsg('Profile updated successfully!')
    } catch (x) {
      setErr(x.data?.detail || x.message || 'Update failed')
    } finally {
      setBusy(false)
    }
  }

  if (!user) return null

  return (
    <div className="container-x py-10">
      <Link to="/dashboard" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 hover:text-ink">
        <ArrowLeft size={16} /> Back to dashboard
      </Link>
      <div className="mx-auto max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="mb-6 text-2xl font-extrabold">Profile</h1>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold">First name</label>
            <input
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              className="input"
              placeholder="Your first name"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Last name</label>
            <input
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              className="input"
              placeholder="Your last name"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Phone number</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input"
              placeholder="0712 345 678"
            />
            <p className="mt-1 text-xs text-zinc-500">Used for SMS notifications (optional)</p>
          </div>
          <div className="pt-2">
            <button type="submit" disabled={busy} className="btn-dark flex w-full items-center justify-center gap-2 !py-3">
              {busy ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              {busy ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
        {msg && <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{msg}</div>}
        {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{err}</div>}
      </div>
    </div>
  )
}
