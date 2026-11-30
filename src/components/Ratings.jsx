import { useEffect, useState } from 'react'
import { Star, Send } from 'lucide-react'
import { api } from '../lib/api'

export function Stars({ value, size = 16 }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-zinc-300'} />
      ))}
    </span>
  )
}

// Course ratings: average + comments + submit form (registered students only)
export default function RatingsBox({ slug, canRate = false, compact = false }) {
  const [d, setD] = useState(null)
  const [stars, setStars] = useState(0)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const load = () => api(`/academy/ratings/${slug}/`).then(setD).catch(() => setD({ average: null, count: 0, items: [], mine: null }))
  useEffect(() => { load() }, [slug]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!d) return null

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('')
    try { await api(`/academy/ratings/${slug}/`, { method: 'POST', body: { rating: stars, comment } }); setMsg('Thanks for your rating!'); setComment(''); load() }
    catch (x) { setMsg(x.message) } finally { setBusy(false) }
  }

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-extrabold"><Star className="fill-amber-400 text-amber-400" />Student ratings</h2>
        {d.average !== null && <p className="flex items-center gap-2 text-sm"><Stars value={d.average} /><b>{d.average}</b><span className="text-zinc-500">({d.count} {d.count === 1 ? 'rating' : 'ratings'})</span></p>}
        {d.average === null && <p className="text-sm text-zinc-500">No ratings yet — be the first!</p>}
      </div>

      {d.items.length > 0 && (
        <ul className="mt-4 space-y-3">
          {d.items.slice(0, compact ? 3 : 50).map((r, i) => (
            <li key={i} className="rounded-xl bg-zinc-50 p-3">
              <div className="flex items-center justify-between gap-2"><p className="text-sm font-bold">{r.name}</p><Stars value={r.rating} size={14} /></div>
              {r.comment && <p className="mt-1 text-sm text-zinc-600">{r.comment}</p>}
              <p className="mt-1 text-xs text-zinc-400">{new Date(r.date).toLocaleDateString('en-KE', { dateStyle: 'medium' })}</p>
            </li>
          ))}
        </ul>
      )}

      {canRate && (
        <form onSubmit={submit} className="mt-5 border-t border-zinc-100 pt-4">
          <p className="text-sm font-bold">{d.mine ? 'Update your rating' : 'Rate this course'}</p>
          <div className="mt-2 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <button key={i} type="button" onClick={() => setStars(i)} aria-label={`${i} stars`}>
                <Star size={26} className={i <= stars ? 'fill-amber-400 text-amber-400' : 'text-zinc-300 hover:text-amber-300'} />
              </button>
            ))}
          </div>
          <textarea className="input mt-3" rows={2} maxLength={1000} placeholder="How was the teaching? (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
          {msg && <p className="mt-2 text-sm font-semibold text-emerald-600">{msg}</p>}
          <button disabled={busy || stars === 0} className="btn-dark mt-3 !py-2"><Send size={15} className="mr-1 inline" />{busy ? 'Saving…' : d.mine ? 'Update rating' : 'Submit rating'}</button>
        </form>
      )}
    </section>
  )
}
