import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Users, Video, ClipboardCheck, GraduationCap, ExternalLink, MessageCircle, BookOpen, BarChart3, Star, Plus, Eye, EyeOff } from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-KE', { dateStyle: 'medium' }) + ' ' + new Date(d).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' }) : ''

const TABS = [['students', 'Students'], ['content', 'Content'], ['sessions', 'Sessions'], ['submissions', 'Submissions'], ['quiz', 'Quiz scores'], ['qa', 'Q&A & posts'], ['ratings', 'Ratings']]

function Content({ id }) {
  const [tab, setTab] = useState('modules')
  const [lessons, setLessons] = useState(null)
  const [modules, setModules] = useState(null)
  const [questions, setQuestions] = useState(null)
  useEffect(() => {
    api(`/tutor/courses/${id}/lessons/`).then(setLessons).catch(() => setLessons([]))
    api(`/tutor/courses/${id}/modules/`).then(setModules).catch(() => setModules([]))
    api(`/tutor/courses/${id}/questions/`).then(setQuestions).catch(() => setQuestions([]))
  }, [id])
  const sub = [['modules', 'Modules'], ['lessons', 'Lessons'], ['quiz', 'Quiz questions']]
  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-xl bg-zinc-100 p-1 w-fit">
        {sub.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${tab === k ? 'bg-white shadow' : 'text-zinc-500'}`}>{l}</button>)}
      </div>
      {tab === 'modules' && <Modules id={id} items={modules} reload={() => api(`/tutor/courses/${id}/modules/`).then(setModules)} />}
      {tab === 'lessons' && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <h3 className="font-bold">Lessons ({lessons?.length ?? '…'})</h3>
          <ul className="mt-3 space-y-2">{(lessons || []).map((l) => <li key={l.id} className="rounded-lg border border-zinc-100 p-3"><p className="font-semibold text-sm">{l.title}</p><p className="text-xs text-zinc-500">{l.kind} · Order: {l.order}</p></li>)}</ul>
        </div>
      )}
      {tab === 'quiz' && <QuizQuestions id={id} items={questions} reload={() => api(`/tutor/courses/${id}/questions/`).then(setQuestions)} />}
    </div>
  )
}

function Modules({ id, items, reload }) {
  const [showNew, setShowNew] = useState(false)
  const [nf, setNf] = useState({ title: '', order: '' })
  const [busy, setBusy] = useState(false)
  const create = async (e) => {
    e.preventDefault(); setBusy(true)
    try { await api(`/tutor/courses/${id}/modules/`, { method: 'POST', body: { title: nf.title, order: nf.order || 0 } }); setShowNew(false); setNf({ title: '', order: '' }); reload() } catch (x) { alert(x.message) } finally { setBusy(false) }
  }
  const del = async (m) => { if (confirm(`Delete module "${m.title}" and its lessons?`)) { await api(`/tutor/courses/${id}/modules/${m.id}/`, { method: 'DELETE' }); reload() } }
  return (
    <div className="space-y-3">
      <button onClick={() => setShowNew(!showNew)} className="btn-light !py-2 w-full"><Plus size={16} className="mr-2" />New module</button>
      {showNew && (
        <form onSubmit={create} className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 flex flex-wrap items-end gap-3">
          <input placeholder="Module title (e.g. Week 1: Basics)" value={nf.title} onChange={(e) => setNf({ ...nf, title: e.target.value })} className="input flex-1 min-w-56" required />
          <input type="number" min="0" placeholder="Order" value={nf.order} onChange={(e) => setNf({ ...nf, order: e.target.value })} className="input w-24" />
          <button type="submit" disabled={busy} className="btn-dark">{busy ? '…' : 'Create'}</button>
        </form>
      )}
      {!items ? <p className="text-sm text-zinc-500">Loading…</p> : items.map((m) => (
        <div key={m.id} className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="font-bold">{m.title} <span className="ml-1 text-xs font-normal text-zinc-400">· {m.lessons.length} lesson{m.lessons.length === 1 ? '' : 's'}</span></p>
            <button onClick={() => del(m)} className="text-red-500 hover:text-red-700" title="Delete module"><Trash2 size={16} /></button>
          </div>
          {m.lessons.length > 0 && <ul className="mt-2 space-y-1">{m.lessons.map((l) => <li key={l.id} className="text-sm text-zinc-600">• {l.title} <span className="text-xs text-zinc-400">({l.kind})</span></li>)}</ul>}
        </div>
      ))}
      {items && !items.length && <p className="rounded-2xl border border-zinc-200 bg-white p-6 text-center text-zinc-500">No modules yet.</p>}
    </div>
  )
}

function QuizQuestions({ id, items, reload }) {
  const [showNew, setShowNew] = useState(false)
  const [nf, setNf] = useState({ text: '', options: ['', ''], correct: 0, order: '' })
  const [busy, setBusy] = useState(false)
  const create = async (e) => {
    e.preventDefault(); setBusy(true)
    try {
      await api(`/tutor/courses/${id}/questions/`, { method: 'POST', body: { text: nf.text, options: nf.options.filter(Boolean), correct: nf.correct, order: nf.order || 0 } })
      setShowNew(false); setNf({ text: '', options: ['', ''], correct: 0, order: '' }); reload()
    } catch (x) { alert(x.message) } finally { setBusy(false) }
  }
  const del = async (q) => { if (confirm('Delete this question?')) { await api(`/tutor/courses/${id}/questions/${q.id}/`, { method: 'DELETE' }); reload() } }
  return (
    <div className="space-y-3">
      <button onClick={() => setShowNew(!showNew)} className="btn-light !py-2 w-full"><Plus size={16} className="mr-2" />New quiz question</button>
      {showNew && (
        <form onSubmit={create} className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 grid gap-3">
          <input placeholder="Question text" value={nf.text} onChange={(e) => setNf({ ...nf, text: e.target.value })} className="input" required />
          {nf.options.map((o, i) => (
            <div key={i} className="flex items-center gap-2">
              <input type="radio" name="correct" checked={nf.correct === i} onChange={() => setNf({ ...nf, correct: i })} title="Mark as correct" />
              <input placeholder={`Option ${i + 1}`} value={o} onChange={(e) => { const opts = [...nf.options]; opts[i] = e.target.value; setNf({ ...nf, options: opts }) }} className="input flex-1" required />
              {nf.options.length > 2 && <button type="button" onClick={() => setNf({ ...nf, options: nf.options.filter((_, j) => j !== i), correct: nf.correct > i ? nf.correct - 1 : nf.correct })} className="text-red-400">✕</button>}
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setNf({ ...nf, options: [...nf.options, ''] })} className="text-sm font-semibold text-brand-blue">+ Add option</button>
            <input type="number" min="0" placeholder="Order" value={nf.order} onChange={(e) => setNf({ ...nf, order: e.target.value })} className="input w-24 ml-auto" />
            <button type="submit" disabled={busy} className="btn-dark">{busy ? '…' : 'Create'}</button>
          </div>
          <p className="text-xs text-zinc-500">Select the radio button next to the correct answer.</p>
        </form>
      )}
      {!items ? <p className="text-sm text-zinc-500">Loading…</p> : items.map((q, i) => (
        <div key={q.id} className="rounded-2xl border border-zinc-200 bg-white p-4 flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold text-sm">{i + 1}. {q.text}</p>
            <p className="mt-1 text-xs text-zinc-500">Answer: <b className="text-emerald-600">{q.options[q.correct] || '—'}</b> · {q.options.length} options</p>
          </div>
          <button onClick={() => del(q)} className="text-red-500 hover:text-red-700 shrink-0" title="Delete question"><Trash2 size={16} /></button>
        </div>
      ))}
      {items && !items.length && <p className="rounded-2xl border border-zinc-200 bg-white p-6 text-center text-zinc-500">No quiz questions yet.</p>}
    </div>
  )
}

function Ratings({ id }) {
  const [items, setItems] = useState(null)
  useEffect(() => { api(`/tutor/courses/${id}/ratings/`).then(setItems).catch(() => setItems([])) }, [id])
  if (!items) return <p className="text-sm text-zinc-500">Loading…</p>
  const avg = items.length ? (items.reduce((s, r) => s + r.rating, 0) / items.length).toFixed(1) : '—'
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5">
      <h3 className="font-bold">Ratings ({items.length}) — Avg: {avg}★</h3>
      <ul className="mt-3 space-y-2">{items.map((r) => <li key={r.id} className="rounded-lg border border-zinc-100 p-3"><p className="text-sm"><b>{r.student}</b> {'★'.repeat(r.rating)}</p>{r.comment && <p className="mt-1 text-xs text-zinc-600">{r.comment}</p>}</li>)}</ul>
    </div>
  )
}

function Students({ id }) {
  const [d, setD] = useState(null)
  useEffect(() => { api(`/tutor/courses/${id}/students/`).then(setD).catch(() => setD([])) }, [id])
  if (!d) return <p className="text-sm text-zinc-500">Loading…</p>
  return (
    <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
      <table className="w-full text-sm">
        <thead><tr className="border-b border-zinc-200 text-left text-xs uppercase tracking-wide text-zinc-500">
          <th className="px-4 py-3">Student</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Status</th>
          <th className="px-4 py-3">Progress</th><th className="px-4 py-3">Best quiz</th><th className="px-4 py-3">Payment</th>
        </tr></thead>
        <tbody>
          {d.map((s) => (
            <tr key={s.id} className="border-b border-zinc-100 last:border-0">
              <td className="px-4 py-3 font-semibold">{s.name}</td>
              <td className="px-4 py-3 text-zinc-600">{s.email}{s.phone ? ` · ${s.phone}` : ''}</td>
              <td className="px-4 py-3"><span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold">{s.status}</span></td>
              <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="h-2 w-24 rounded-full bg-zinc-100"><div className="h-2 rounded-full bg-emerald-500" style={{ width: `${s.progress}%` }} /></div>{s.progress}%</div></td>
              <td className="px-4 py-3">{s.best_quiz === null ? '—' : <span className={s.quiz_passed ? 'font-bold text-emerald-600' : 'text-red-600'}>{s.best_quiz}% {s.quiz_passed ? '✓' : ''}</span>}</td>
              <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${s.payment_status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{s.payment_status}</span></td>
            </tr>
          ))}
          {!d.length && <tr><td colSpan="6" className="px-4 py-8 text-center text-zinc-500">No students yet.</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

function Sessions({ id }) {
  const [d, setD] = useState(null)
  const [open, setOpen] = useState(null)
  const [att, setAtt] = useState({})
  const [showNew, setShowNew] = useState(false)
  const [nf, setNf] = useState({ title: '', starts_at: '', meet_url: '', notes: '' })
  const [busy, setBusy] = useState(false)
  useEffect(() => { api(`/tutor/courses/${id}/sessions/`).then(setD).catch(() => setD([])) }, [id])
  const create = async (e) => {
    e.preventDefault(); setBusy(true)
    try { await api(`/tutor/courses/${id}/sessions/`, { method: 'POST', body: { ...nf, starts_at: nf.starts_at ? new Date(nf.starts_at).toISOString() : null } }); setShowNew(false); setNf({ title: '', starts_at: '', meet_url: '', notes: '' }); api(`/tutor/courses/${id}/sessions/`).then(setD) } catch (x) { alert(x.message) } finally { setBusy(false) }
  }
  const toggle = async (s) => {
    if (open === s.id) return setOpen(null)
    setOpen(s.id)
    if (!att[s.id]) setAtt((a) => ({ ...a, [s.id]: undefined }))
    try { const r = await api(`/tutor/sessions/${s.id}/attendance/`); setAtt((a) => ({ ...a, [s.id]: r })) } catch { setAtt((a) => ({ ...a, [s.id]: [] })) }
  }
  if (!d) return <p className="text-sm text-zinc-500">Loading…</p>
  return (
    <div className="space-y-3">
      <button onClick={() => setShowNew(!showNew)} className="btn-light !py-2 w-full"><Plus size={16} className="mr-2" />New session</button>
      {showNew && (
        <form onSubmit={create} className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 grid gap-3">
          <input placeholder="Session title" value={nf.title} onChange={(e) => setNf({ ...nf, title: e.target.value })} className="input" required />
          <input type="datetime-local" value={nf.starts_at} onChange={(e) => setNf({ ...nf, starts_at: e.target.value })} className="input" />
          <input placeholder="Google Meet URL" value={nf.meet_url} onChange={(e) => setNf({ ...nf, meet_url: e.target.value })} className="input" />
          <textarea placeholder="Session notes" rows={2} value={nf.notes} onChange={(e) => setNf({ ...nf, notes: e.target.value })} className="input" />
          <div className="flex gap-2"><button type="submit" disabled={busy} className="btn-dark">{busy ? 'Creating…' : 'Create'}</button><button type="button" onClick={() => setShowNew(false)} className="btn-light">Cancel</button></div>
        </form>
      )}
      {d.map((s) => (
        <div key={s.id} className="rounded-2xl border border-zinc-200 bg-white">
          <button onClick={() => toggle(s)} className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-3 text-left">
            <div><p className="font-bold">{s.title} {s.archived && <span className="ml-1 rounded bg-zinc-200 px-1.5 py-0.5 text-[10px] font-bold uppercase">archived</span>}</p>
              <p className="text-xs text-zinc-500">{fmtDate(s.starts_at)}{s.recording_url ? ' · 🎥 recording' : ''}{s.has_notes_pdf ? ' · 📄 notes' : ''}</p></div>
            <div className="text-right text-sm"><b>{s.verified}</b> verified · {s.checked_in} checked in · <b>{s.attendance_pct}%</b></div>
          </button>
          {open === s.id && (
            <div className="border-t border-zinc-100 px-4 py-3">
              {s.meet_url && <a href={s.meet_url} target="_blank" rel="noreferrer" className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-blue">Join Meet <ExternalLink size={13} /></a>}
              {att[s.id] === undefined && <p className="text-sm text-zinc-500">Loading attendance…</p>}
              {Array.isArray(att[s.id]) && (
                <table className="mt-2 w-full text-sm">
                  <thead><tr className="text-left text-xs uppercase text-zinc-500"><th className="py-1">Student</th><th>Checked in</th><th>Verified</th></tr></thead>
                  <tbody>{att[s.id].map((a) => (
                    <tr key={a.id} className="border-t border-zinc-100"><td className="py-1.5 font-medium">{a.name}<span className="ml-1 text-xs text-zinc-400">{a.email}</span></td>
                      <td className="text-zinc-600">{fmtDate(a.checked_in_at)}</td>
                      <td>{a.verified ? <span className="font-bold text-emerald-600">✓</span> : <span className="text-zinc-400">pending</span>}</td></tr>))}
                    {!att[s.id].length && <tr><td colSpan="3" className="py-3 text-center text-zinc-500">No check-ins yet.</td></tr>}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      ))}
      {!d.length && <p className="rounded-2xl border border-zinc-200 bg-white p-6 text-center text-zinc-500">No sessions yet.</p>}
    </div>
  )
}

function Submissions({ id }) {
  const [d, setD] = useState(null)
  const [status, setStatus] = useState('')
  const [fb, setFb] = useState({})
  const load = () => api(`/tutor/submissions/?course=${id}${status ? `&status=${status}` : ''}`).then(setD).catch(() => setD([]))
  useEffect(() => { load() }, [id, status]) // eslint-disable-line react-hooks/exhaustive-deps
  const act = async (p, patch) => { await api(`/tutor/submissions/${p.id}/`, { method: 'PATCH', body: patch }); load() }
  if (!d) return <p className="text-sm text-zinc-500">Loading…</p>
  return (
    <div className="space-y-3">
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-zinc-300 px-3 py-2 text-sm">
        <option value="">All submissions</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="changes">Needs changes</option>
      </select>
      {d.map((p) => (
        <div key={p.id} className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold">{p.name} <span className="text-sm font-normal text-zinc-500">· {p.course} · {p.email}</span></p>
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${p.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : p.status === 'changes' ? 'bg-amber-100 text-amber-700' : 'bg-zinc-100 text-zinc-600'}`}>{p.status}</span>
          </div>
          {p.link && <a href={p.link} target="_blank" rel="noreferrer" className="mt-1 inline-block text-sm font-semibold text-brand-blue">View submission ↗</a>}
          {p.notes && <p className="mt-2 whitespace-pre-line text-sm text-zinc-600">{p.notes}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <input className="input flex-1 !py-1.5 text-sm" placeholder="Feedback for student…" value={fb[p.id] ?? p.feedback ?? ''} onChange={(e) => setFb((f) => ({ ...f, [p.id]: e.target.value }))} />
            <button onClick={() => act(p, { status: 'approved', feedback: fb[p.id] ?? p.feedback })} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-bold text-white">Approve</button>
            <button onClick={() => act(p, { status: 'changes', feedback: fb[p.id] ?? p.feedback })} className="rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-bold text-white">Request changes</button>
          </div>
        </div>
      ))}
      {!d.length && <p className="rounded-2xl border border-zinc-200 bg-white p-6 text-center text-zinc-500">No submissions.</p>}
    </div>
  )
}

function Quiz({ id }) {
  const [d, setD] = useState(null)
  useEffect(() => { api(`/tutor/courses/${id}/quiz-attempts/`).then(setD).catch(() => setD([])) }, [id])
  if (!d) return <p className="text-sm text-zinc-500">Loading…</p>
  return (
    <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
      <table className="w-full text-sm">
        <thead><tr className="border-b border-zinc-200 text-left text-xs uppercase tracking-wide text-zinc-500">
          <th className="px-4 py-3">Student</th><th className="px-4 py-3">Score</th><th className="px-4 py-3">Result</th><th className="px-4 py-3">Date</th>
        </tr></thead>
        <tbody>
          {d.map((q) => (
            <tr key={q.id} className="border-b border-zinc-100 last:border-0">
              <td className="px-4 py-3"><p className="font-semibold">{q.name}</p><p className="text-xs text-zinc-500">{q.email}</p></td>
              <td className="px-4 py-3 font-bold">{q.score}%</td>
              <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${q.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{q.passed ? 'Passed' : 'Failed'}</span></td>
              <td className="px-4 py-3 text-zinc-500">{fmtDate(q.created_at)}</td>
            </tr>
          ))}
          {!d.length && <tr><td colSpan="4" className="px-4 py-8 text-center text-zinc-500">No quiz attempts yet.</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

function TutorLogin() {
  const { login } = useAuth()
  const [f, setF] = useState({ email: '', password: '', remember: true })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    try { const r = await api('/auth/tutor-login/', { method: 'POST', body: { email: f.email, password: f.password, remember: f.remember } }); login(r, f.remember) }
    catch (x) { setErr(x.data?.detail || x.message) } finally { setBusy(false) }
  }
  return (
    <div className="container-x flex min-h-[60vh] items-center justify-center py-16">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-zinc-200 bg-white p-8 shadow-xl">
        <GraduationCap className="text-brand-blue" size={40} />
        <h1 className="mt-3 text-2xl font-extrabold">Tutor login</h1>
        <p className="mt-1 text-sm text-zinc-500">For assigned tutors and staff only.</p>
        <label className="mt-5 block text-sm font-medium">Email<input type="email" required className="input mt-1" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label className="mt-3 block text-sm font-medium">Password<input type="password" required className="input mt-1" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={f.remember} onChange={(e) => setF({ ...f, remember: e.target.checked })} className="h-4 w-4 accent-ink" />Remember me</label>
        {err && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
        <button disabled={busy} className="btn-grad mt-5 w-full">{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="mt-4 text-center text-xs text-zinc-400">Student? <Link to="/auth" className="font-semibold text-brand-blue hover:underline">Log in here</Link></p>
      </form>
    </div>
  )
}

function QandA({ id }) {
  const [comments, setComments] = useState(null)
  const [ann, setAnn] = useState({ title: '', body: '', pinned: false })
  const [fb, setFb] = useState({})
  const [msg, setMsg] = useState('')
  const load = () => api(`/tutor/courses/${id}/comments/`).then(setComments).catch(() => setComments([]))
  useEffect(() => { load() }, [id]) // eslint-disable-line react-hooks/exhaustive-deps
  const postAnn = async (e) => {
    e.preventDefault(); setMsg('')
    try { await api(`/tutor/courses/${id}/announcements/`, { method: 'POST', body: ann }); setAnn({ title: '', body: '', pinned: false }); setMsg('Announcement posted ✔'); load() }
    catch (x) { setMsg(x.message) }
  }
  const reply = async (c) => {
    const body = (fb[c.id] || '').trim(); if (!body) return
    try { await api(`/academy/lessons/${c.lesson_id}/comments/`, { method: 'POST', body: { body, parent: c.id } }); setFb((f) => ({ ...f, [c.id]: '' })); load() }
    catch (x) { alert(x.message) }
  }
  return (
    <div className="space-y-4">
      <form onSubmit={postAnn} className="rounded-2xl border border-zinc-200 bg-white p-4">
        <p className="font-bold">📣 New announcement</p>
        <p className="mt-0.5 text-xs text-zinc-500">Shown at the top of every student's course page.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <input required className="input flex-1 !py-2 text-sm" placeholder="Title (e.g. Class moved to Friday)" value={ann.title} onChange={(e) => setAnn({ ...ann, title: e.target.value })} />
          <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={ann.pinned} onChange={(e) => setAnn({ ...ann, pinned: e.target.checked })} className="accent-ink" />Pin</label>
        </div>
        <textarea required rows={2} className="input mt-2 text-sm" placeholder="Message to students…" value={ann.body} onChange={(e) => setAnn({ ...ann, body: e.target.value })} />
        {msg && <p className="mt-1 text-sm font-semibold text-emerald-600">{msg}</p>}
        <button className="btn-dark mt-2 !px-4 !py-2 text-sm">Post announcement</button>
      </form>
      <div className="rounded-2xl border border-zinc-200 bg-white p-4">
        <p className="font-bold">💬 Lesson questions</p>
        {!comments && <p className="mt-2 text-sm text-zinc-500">Loading…</p>}
        {comments?.length === 0 && <p className="mt-2 text-sm text-zinc-500">No comments yet.</p>}
        <ul className="mt-2 divide-y divide-zinc-100">
          {comments?.map((c) => (
            <li key={c.id} className="py-3">
              <p className="text-xs text-zinc-400">{c.lesson_title} · {new Date(c.date).toLocaleDateString('en-KE', { dateStyle: 'medium' })}</p>
              <p className="mt-0.5 text-sm"><b>{c.name}{c.is_tutor ? ' · Tutor' : ''}:</b> {c.body}</p>
              <div className="mt-1.5 flex gap-2">
                <input className="input flex-1 !py-1 text-xs" placeholder="Reply as tutor…" value={fb[c.id] || ''} onChange={(e) => setFb((f) => ({ ...f, [c.id]: e.target.value }))} />
                <button onClick={() => reply(c)} className="rounded-lg bg-brand-blue px-3 py-1 text-xs font-bold text-white">Reply</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function Tutor() {
  const { user, ready, logout } = useAuth()
  const [courses, setCourses] = useState(null)
  const [sel, setSel] = useState(null)
  const [tab, setTab] = useState('students')
  const [showPw, setShowPw] = useState(false)
  const [pw, setPw] = useState({ old: '', new: '', new2: '' })
  const [showPwNew, setShowPwNew] = useState(false)
  const [pwBusy, setPwBusy] = useState(false)
  const [pwErr, setPwErr] = useState('')
  useEffect(() => { if (user) api('/tutor/courses/').then(setCourses).catch(() => setCourses([])) }, [user])
  const changePw = async (e) => {
    e.preventDefault(); setPwBusy(true); setPwErr('')
    if (pw.new !== pw.new2) { setPwErr('New passwords do not match'); setPwBusy(false); return }
    if (pw.new.length < 8) { setPwErr('Password must be at least 8 characters'); setPwBusy(false); return }
    try {
      await api('/academy/me/', { method: 'PATCH', body: { password: pw.new } })
      setShowPw(false); setPw({ old: '', new: '', new2: '' })
    } catch (x) { setPwErr(x.data?.detail || x.message) } finally { setPwBusy(false) }
  }
  if (!ready) return <div className="container-x py-24"><div className="h-40 animate-pulse rounded-2xl bg-zinc-200" /></div>
  if (!user) return <TutorLogin />
  if (!courses) return <div className="container-x py-24"><div className="h-40 animate-pulse rounded-2xl bg-zinc-200" /></div>
  if (!courses.length) return (
    <div className="container-x py-24 text-center">
      <GraduationCap className="mx-auto text-zinc-300" size={48} />
      <h1 className="mt-4 text-2xl font-extrabold">No courses assigned</h1>
      <p className="mt-2 text-zinc-500">Ask the admin to assign you as tutor on a course.</p>
    </div>
  )
  const c = courses.find((x) => x.id === sel) || courses[0]
  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">Tutor dashboard</h1>
          <p className="mt-1 text-sm text-zinc-500">{user.email} · {courses.length} course{courses.length === 1 ? '' : 's'} assigned</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowPw(true)} className="btn-light !py-2">Change password</button>
          <Link to="/dashboard" className="btn-light !py-2"><ArrowLeft size={14} className="mr-1 inline" /> Student view</Link>
        </div>
      </div>
      {showPw && (
        <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-lg">
          <h3 className="font-bold mb-4">Change password</h3>
          <form onSubmit={changePw} className="space-y-3">
            <div className="relative">
              <input type={showPwNew ? 'text' : 'password'} placeholder="New password (min 8 chars)" className="input" value={pw.new} onChange={(e) => setPw({ ...pw, new: e.target.value })} required minLength={8} />
              <button type="button" onClick={() => setShowPwNew(!showPwNew)} className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">{showPwNew ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            <div className="relative">
              <input type={showPwNew ? 'text' : 'password'} placeholder="Repeat new password" className="input" value={pw.new2} onChange={(e) => setPw({ ...pw, new2: e.target.value })} required minLength={8} />
              <button type="button" onClick={() => setShowPwNew(!showPwNew)} className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">{showPwNew ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={pwBusy} className="btn-dark">{pwBusy ? '…' : 'Update password'}</button>
              <button type="button" onClick={() => setShowPw(false)} className="btn-light">Cancel</button>
            </div>
            {pwErr && <p className="text-sm text-red-600">{pwErr}</p>}
          </form>
        </div>
      )}
      <div className="mt-6 flex flex-wrap gap-2">
        {courses.map((x) => (
          <button key={x.id} onClick={() => { setSel(x.id); setTab('students') }}
            className={`rounded-xl border px-4 py-3 text-left transition ${c.id === x.id ? 'border-brand-blue bg-blue-50' : 'border-zinc-200 bg-white hover:border-zinc-300'}`}>
            <p className="font-bold">{x.name}</p>
            <p className="text-xs text-zinc-500">{x.students} students · {x.pending_submissions} pending submissions</p>
          </button>
        ))}
      </div>
      <div className="mt-6 flex gap-1 overflow-x-auto rounded-xl bg-zinc-100 p-1">
        {TABS.map(([k, l], i) => {
          const Icon = [Users, BookOpen, Video, ClipboardCheck, BarChart3, MessageCircle, Star][i]
          return <button key={k} onClick={() => setTab(k)} className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold ${tab === k ? 'bg-white shadow' : 'text-zinc-500'}`}>
            <Icon size={15} /> {l}
          </button>
        })}
      </div>
      <div className="mt-4">
        {tab === 'students' && <Students id={c.id} />}
        {tab === 'content' && <Content id={c.id} />}
        {tab === 'sessions' && <Sessions id={c.id} />}
        {tab === 'submissions' && <Submissions id={c.id} />}
        {tab === 'quiz' && <Quiz id={c.id} />}
        {tab === 'qa' && <QandA id={c.id} />}
        {tab === 'ratings' && <Ratings id={c.id} />}
      </div>
    </div>
  )
}
