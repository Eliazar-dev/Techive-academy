import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Circle, Lock, Video, FileText, Download, Award, ExternalLink, Printer, MessageCircle, Send, Reply, X, Bookmark, Flame, Moon, Sun, Gauge } from 'lucide-react'
import { api, tokens } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useContent } from '../lib/content'
import { useSEO } from '../components/ui'
import { videoEmbed } from '../lib/academy'
import RatingsBox from '../components/Ratings'

function LessonComments({ lessonId }) {
  const [items, setItems] = useState(null)
  const [body, setBody] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const load = () => api(`/academy/lessons/${lessonId}/comments/`).then(setItems).catch(() => setItems([]))
  useEffect(() => { setItems(null); setReplyTo(null); load() }, [lessonId]) // eslint-disable-line react-hooks/exhaustive-deps
  const post = async (e, parent = null) => {
    e.preventDefault(); if (!body.trim()) return
    setBusy(true); setErr('')
    try { await api(`/academy/lessons/${lessonId}/comments/`, { method: 'POST', body: { body, parent } }); setBody(''); setReplyTo(null); load() }
    catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  const fmtD = (d) => {
    const date = new Date(d)
    const now = new Date()
    const isToday = date.toDateString() === now.toDateString()
    const time = date.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })
    return isToday ? time : date.toLocaleDateString('en-KE', { month: 'short', day: 'numeric' }) + ' ' + time
  }
  const Row = ({ c, isReply = false }) => (
    <div className={isReply ? 'ml-8 mt-2' : 'mt-4'}>
      <div className={`flex gap-3 ${isReply ? '' : ''}`}>
        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${c.is_tutor ? 'bg-brand-blue text-white' : 'bg-emerald-500 text-white'}`}>
          {c.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className={`font-semibold text-sm ${c.is_tutor ? 'text-brand-blue' : 'text-zinc-800'}`}>{c.name}</span>
            {c.is_tutor && <span className="text-[10px] font-bold uppercase tracking-wider bg-brand-blue/10 text-brand-blue px-1.5 py-0.5 rounded">Tutor</span>}
            <span className="text-xs text-zinc-400">{fmtD(c.date)}</span>
          </div>
          <div className={`mt-1.5 rounded-2xl px-4 py-2.5 ${c.is_tutor ? 'bg-blue-50 text-zinc-800' : 'bg-emerald-50 text-zinc-800'}`}>
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{c.body}</p>
          </div>
          {!isReply && (
            <button onClick={() => { setReplyTo(c); setBody(''); document.getElementById('comment-input')?.focus() }} className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-brand-blue transition">
              <Reply size={12} /> Reply
            </button>
          )}
        </div>
      </div>
    </div>
  )
  return (
    <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-6">
        <MessageCircle className="text-brand-blue" size={20} />
        <h4 className="text-lg font-bold text-zinc-800">Discussion</h4>
        <span className="ml-auto text-xs font-semibold text-zinc-400 bg-zinc-100 px-2 py-1 rounded-full">{items?.length ?? '…'} messages</span>
      </div>
      {items === null && <p className="text-sm text-zinc-400">Loading discussion…</p>}
      {items?.length === 0 && (
        <div className="text-center py-8">
          <MessageCircle className="mx-auto mb-2 text-zinc-300" size={32} />
          <p className="text-sm text-zinc-500">No questions yet — start the discussion!</p>
        </div>
      )}
      <div className="space-y-1">
        {items?.map((c) => <div key={c.id}><Row c={c} />{c.replies?.map((r) => <Row key={r.id} c={r} isReply />)}</div>)}
      </div>
      <form onSubmit={(e) => post(e, replyTo?.id || null)} className="mt-6 pt-4 border-t border-zinc-100">
        {replyTo && (
          <div className="mb-3 flex items-center gap-2 bg-zinc-50 rounded-lg px-3 py-2">
            <Reply size={14} className="text-zinc-400" />
            <span className="text-xs text-zinc-600">Replying to <b>{replyTo.name}</b></span>
            <button type="button" onClick={() => setReplyTo(null)} className="ml-auto text-zinc-400 hover:text-red-500"><X size={14} /></button>
          </div>
        )}
        <div className="flex gap-3">
          <input
            id="comment-input"
            className="input flex-1 !py-3 text-sm"
            placeholder={replyTo ? 'Write your reply…' : 'Ask a question or share your thoughts…'}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={1000}
          />
          <button disabled={busy || !body.trim()} className="btn-dark shrink-0 !px-5 flex items-center gap-2">
            {busy ? '…' : <><Send size={16} /> Post</>}
          </button>
        </div>
        {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
      </form>
    </div>
  )
}

function LessonView({ lesson, onDone, busy }) {
  const v = videoEmbed(lesson.video_url)
  const videoRef = useRef(null)
  const [speed, setSpeed] = useState(1)
  const changeSpeed = (newSpeed) => {
    setSpeed(newSpeed)
    if (videoRef.current) videoRef.current.playbackRate = newSpeed
  }
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
      <h3 className="text-xl font-extrabold">{lesson.title}</h3>
      {v?.type === 'iframe' && <div className="mt-4 aspect-video overflow-hidden rounded-xl bg-black"><iframe title={lesson.title} src={v.src} className="h-full w-full" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen /></div>}
      {v?.type === 'video' && (
        <div className="mt-4">
          <video ref={videoRef} className="w-full rounded-xl bg-black" src={v.src} controls />
          <div className="mt-2 flex items-center gap-2">
            <Gauge size={16} className="text-zinc-400" />
            <span className="text-xs text-zinc-500">Speed:</span>
            {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (
              <button
                key={s}
                onClick={() => changeSpeed(s)}
                className={`px-2 py-1 rounded text-xs font-semibold ${speed === s ? 'bg-brand-grad text-white' : 'bg-zinc-100 hover:bg-zinc-200'}`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      )}
      {v?.type === 'link' && <a href={v.src} target="_blank" rel="noreferrer" className="btn-light mt-4"><ExternalLink size={16} />Open video</a>}
      {lesson.body && <p className="mt-4 whitespace-pre-wrap leading-relaxed text-zinc-700">{lesson.body}</p>}
      {lesson.file_url && <a href={lesson.file_url} target="_blank" rel="noreferrer" className="btn-light mt-4"><Download size={16} />Download notes</a>}
      {lesson.resources?.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-bold uppercase tracking-widest text-zinc-400">Resources</p>
          <ul className="mt-2 space-y-1.5">{lesson.resources.map((r) => (
            <li key={r.id} className="flex items-center gap-2">
              {r.has_pdf ? (
                <button onClick={() => downloadFile(`/academy/resources/${r.id}/pdf/`, `${r.title}.pdf`)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline"><Download size={14} />{r.title}</button>
              ) : null}
            </li>))}
          </ul>
        </div>
      )}
      <div className="mt-6">{lesson.done ? <p className="font-semibold text-emerald-600">✔ Completed</p> : <button onClick={onDone} disabled={busy} className="btn-grad">{busy ? 'Saving…' : 'Mark as complete'}</button>}</div>
      <LessonComments lessonId={lesson.id} />
    </div>
  )
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

// fetch with token + one silent refresh on 401 (mirrors api() but returns raw Response for files/CSV)
async function authedFetch(path, opts = {}) {
  const t = tokens.get()
  const go = (access) => fetch(`${API_BASE}${path}`, { ...opts, headers: { ...(opts.headers || {}), Authorization: `Bearer ${access}` } })
  let res = await go(t?.access)
  if (res.status === 401 && t?.refresh) {
    const r = await fetch(`${API_BASE}/auth/token/refresh/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh: t.refresh }) })
    if (r.ok) {
      const d = await r.json()
      tokens.set({ ...t, access: d.access, ...(d.refresh && { refresh: d.refresh }) }, !!localStorage.getItem('techive_tokens'))
      res = await go(d.access)
    }
  }
  return res
}

async function downloadFile(path, filename) {
  const res = await authedFetch(path)
  if (!res.ok) { alert('Download failed. Please try again.'); return }
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}

function QuizReviewPanel({ attemptId, onClose }) {
  const [d, setD] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => { api(`/academy/quiz-attempts/${attemptId}/review/`).then(setD).catch((e) => setErr(e.message)) }, [attemptId])
  if (err) return <p className="mt-3 text-sm text-red-600">{err}</p>
  if (!d) return <p className="mt-3 text-sm text-zinc-500">Loading review…</p>
  return (
    <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
      <div className="flex items-center justify-between"><p className="font-extrabold">Attempt review — {d.score}% {d.passed ? '✔' : ''}</p><button onClick={onClose} className="text-sm font-semibold text-zinc-500 hover:text-ink">Close ✕</button></div>
      <ul className="mt-3 space-y-3">
        {d.questions.map((q, i) => (
          <li key={q.id} className={`rounded-xl p-3 text-sm ${q.is_correct ? 'bg-emerald-50' : 'bg-red-50'}`}>
            <p className="font-bold">{i + 1}. {q.text}</p>
            <p className="mt-1">Your answer: <b>{q.chosen === null ? '—' : q.options[q.chosen]}</b> {q.is_correct ? <span className="text-emerald-600">✔</span> : <span className="text-red-600">✘</span>}</p>
            {!q.is_correct && <p className="text-emerald-700">Correct: <b>{q.options[q.correct]}</b></p>}
          </li>
        ))}
      </ul>
    </div>
  )
}

function QuizBox({ slug, info, reload }) {
  const [qs, setQs] = useState(null)
  const [ans, setAns] = useState({})
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [left, setLeft] = useState(null)
  const [reviewId, setReviewId] = useState(null)
  const submitRef = useRef(null)
  const exhausted = info.max_attempts != null && info.attempts_used >= info.max_attempts
  if (!info.count) return null
  const start = async () => { setErr(''); try { const r = await api(`/academy/quiz/${slug}/`); setQs(r.questions); setAns({}); setRes(null) } catch (e) { setErr(e.message) } }
  const submit = useCallback(async (auto = false) => {
    if (busy) return
    setBusy(true); setErr('')
    try { setRes(await api(`/academy/quiz/${slug}/`, { method: 'POST', body: { answers: ans } })); setQs(null); setLeft(null); reload() } catch (e) { setErr(e.message); if (!auto) setQs(null) } finally { setBusy(false) }
  }, [ans, busy, slug, reload])
  submitRef.current = submit
  useEffect(() => {
    if (!qs || !info.time_limit) { setLeft(null); return }
    setLeft(info.time_limit * 60)
    const t = setInterval(() => setLeft((s) => (s === null ? s : s - 1)), 1000)
    return () => clearInterval(t)
  }, [qs, info.time_limit])
  useEffect(() => { if (left === 0 && qs) submitRef.current?.(true) }, [left, qs]) // eslint-disable-line react-hooks/exhaustive-deps
  const mm = left === null ? null : `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`
  const attemptsText = info.max_attempts ? `Attempts: ${info.attempts_used}/${info.max_attempts}` : `Attempts used: ${info.attempts_used}`
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold">Quiz</h2>
          <p className="mt-1 text-sm text-zinc-600">{info.count} questions. Pass mark {info.pass_mark}%.{info.time_limit ? ` Time limit ${info.time_limit} min.` : ''} {attemptsText}.{info.best !== null && <> Best score: <b>{info.best}%</b> {info.passed && '✔'}</>}</p>
        </div>
        <button onClick={() => downloadFile('/academy/quiz-attempts/', 'my-quiz-results.csv')} className="btn-light !px-3 !py-1.5 text-xs"><Download size={14} className="mr-1 inline" />My results (CSV)</button>
      </div>
      {(info.max_attempts || info.time_limit) && (
        <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
          <p className="font-extrabold uppercase tracking-widest text-sky-600">Quiz rules</p>
          <ul className="mt-2 space-y-1">
            {info.time_limit && <li>⏱ <b>Time limit: {info.time_limit} minutes</b> — the timer starts when you begin and the quiz submits automatically at 0:00.</li>}
            {info.max_attempts && <li>🔁 <b>Attempts: {info.attempts_used} of {info.max_attempts} used</b> — each submit counts as one attempt, even if you close the page.</li>}
            <li>🎯 <b>Pass mark: {info.pass_mark}%</b></li>
          </ul>
        </div>
      )}
      {err && <p role="alert" className="mt-3 text-sm text-red-600">{err}</p>}
      {res && <div className={`mt-4 rounded-xl p-4 font-bold ${res.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>{res.passed ? `Passed! ${res.score}%` : `You scored ${res.score}%. Review the lessons and try again.`}
        {res.attempt_id && <button onClick={() => setReviewId(res.attempt_id)} className="ml-3 text-sm font-semibold underline">Review answers</button>}</div>}
      {reviewId && <QuizReviewPanel attemptId={reviewId} onClose={() => setReviewId(null)} />}
      {info.attempts?.length > 0 && !qs && (
        <div className="mt-4">
          <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">Past attempts</p>
          <ul className="mt-1 space-y-1">{info.attempts.map((a) => (
            <li key={a.id} className="flex items-center justify-between text-sm">
              <span className="text-zinc-500">{new Date(a.date).toLocaleDateString('en-KE', { dateStyle: 'medium' })} — <b className={a.passed ? 'text-emerald-600' : 'text-red-600'}>{a.score}%</b></span>
              <button onClick={() => setReviewId(a.id)} className="text-xs font-semibold text-brand-blue hover:underline">Review</button>
            </li>))}
          </ul>
        </div>
      )}
      {exhausted && <p className="mt-4 rounded-xl bg-zinc-100 p-4 text-sm font-semibold text-zinc-600">You have used all your quiz attempts for this course.</p>}
      {!qs && !exhausted && <button onClick={start} className="btn-dark mt-4">{info.best === null ? 'Start quiz' : 'Retake quiz'}</button>}
      {qs && (
        <div className="mt-5 space-y-6">
          {mm && <p className={`rounded-xl px-4 py-2 text-center font-mono text-lg font-extrabold ${left <= 60 ? 'bg-red-50 text-red-600' : 'bg-sky-50 text-sky-700'}`}>⏱ {mm} remaining</p>}
          {qs.map((q, n) => (
            <fieldset key={q.id}><legend className="font-bold whitespace-pre-wrap">{n + 1}. {q.text}</legend>
              <div className="mt-2 space-y-2">{q.options.map((o, i) => (
                <label key={i} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm ${ans[q.id] === i ? 'border-brand-blue bg-sky-50' : 'border-zinc-200'}`}>
                  <input type="radio" name={`q${q.id}`} checked={ans[q.id] === i} onChange={() => setAns({ ...ans, [q.id]: i })} className="accent-brand-blue" />{o}</label>))}</div></fieldset>))}
          <button onClick={() => submit(false)} disabled={busy || Object.keys(ans).length < qs.length} className="btn-grad">{busy ? 'Marking…' : 'Submit answers'}</button>
        </div>
      )}
    </section>
  )
}

function ProjectBox({ slug, course, project, reload }) {
  const [f, setF] = useState({ link: project?.link || '', notes: project?.notes || '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  if (!course.project_brief) return null
  const approved = project?.status === 'approved'
  const send = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    try { await api(`/academy/project/${slug}/`, { method: 'POST', body: f }); reload() } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  const requirements = Array.isArray(course.project_requirements) ? course.project_requirements : []
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6">
      <h2 className="text-xl font-extrabold">{course.project_title || 'Final project'}</h2>
      {course.project_brief && <p className="mt-2 whitespace-pre-line text-zinc-700">{course.project_brief}</p>}
      {requirements.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-bold uppercase tracking-widest text-zinc-400">Requirements</p>
          <ul className="mt-2 space-y-1.5">{requirements.map((r, i) => <li key={i} className="flex items-start gap-2 text-sm text-zinc-700"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-brand-cyan" />{r}</li>)}</ul>
        </div>
      )}
      {project && <p className={`mt-4 rounded-xl p-3 text-sm font-bold ${approved ? 'bg-emerald-50 text-emerald-700' : project.status === 'changes' ? 'bg-amber-50 text-amber-800' : 'bg-sky-50 text-sky-800'}`}>{approved ? 'Approved ✔' : project.status === 'changes' ? 'Changes requested' : 'Submitted: waiting for review'}</p>}
      {project?.feedback && <p className="mt-2 rounded-xl bg-zinc-50 p-3 text-sm"><b>Tutor feedback:</b> {project.feedback}</p>}
      {!approved && (
        <form onSubmit={send} className="mt-4 space-y-3">
          <input className="input" type="url" placeholder="Link to your project (https://…)" value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} />
          <textarea className="input" rows={3} placeholder="Notes for your tutor (optional)" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
          {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
          <button disabled={busy} className="btn-dark">{busy ? 'Sending…' : project ? 'Resubmit project' : 'Submit project'}</button>
        </form>
      )}
    </section>
  )
}

function PayStatusCard({ status, seconds }) {
  if (status === 'confirmed') return (
    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
      <div className="relative mx-auto mb-2 h-14 w-14">
        <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60"></span>
        <CheckCircle2 size={56} className="relative mx-auto text-emerald-500" />
      </div>
      <p className="text-lg font-extrabold text-emerald-700">Payment confirmed!</p>
      <p className="mt-1 text-xs text-emerald-600">A receipt has been sent to your email.</p>
    </div>
  )
  if (status === 'failed') return (
    <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-center">
      <p className="text-sm font-extrabold text-red-700">Payment not received</p>
      <p className="mt-1 text-xs text-red-600">The prompt expired or was cancelled. You can try again below.</p>
    </div>
  )
  if (status !== 'waiting') return null
  return (
    <div className="mt-4 rounded-xl bg-brand-grad/10 border border-brand-cyan/30 p-4 text-center backdrop-blur-sm">
      <div className="flex items-center justify-center gap-2 mb-2">
        <div className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse"></div>
        <p className="text-sm font-semibold text-zinc-800">M-Pesa STK Push sent to your phone</p>
      </div>
      <p className="mt-1 text-3xl font-extrabold text-brand-cyan">{seconds}s</p>
      <p className="mt-1 text-xs text-zinc-600">Enter your M-Pesa PIN when prompted</p>
    </div>
  )
}

function CertBox({ slug, data, pay, busy, reload, user, content, showPayTimer, payTimer, payStatus }) {
  const c = data.certificate
  const [err, setErr] = useState('')
  const [certCode, setCertCode] = useState(null)
  const [downloading, setDownloading] = useState(false)
  const [emailing, setEmailing] = useState(false)
  const [mpesaPhone, setMpesaPhone] = useState('')
  const claim = async () => { setErr(''); try { await api(`/academy/certificate/${slug}/`, { method: 'POST' }); reload() } catch (e) { setErr(e.message) } }
  const payCert = async (method) => { await pay('certificate', method, mpesaPhone) }
  // Fetch certificate code when certificate is issued
  useEffect(() => {
    if (c.code) {
      api('/academy/certificates/my-codes/').then((codes) => {
        const userCode = codes.find((code) => code.course_id === data.course.id)
        if (userCode) setCertCode(userCode)
      }).catch(() => {})
    }
  }, [c.code, data.course.id])
  const downloadCert = async () => {
    if (!certCode?.code) return
    setDownloading(true)
    try {
      const res = await authedFetch(`/academy/certificates/${certCode.code}/download/`)
      if (!res.ok) { alert('Download failed. Certificate may already be downloaded.'); return }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = `certificate-${certCode.code}.pdf`
      document.body.appendChild(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 60000)
    } catch (x) { alert(x.message) } finally { setDownloading(false) }
  }
  const emailCert = async () => {
    if (!certCode?.code) return
    setEmailing(true)
    try {
      await api(`/academy/certificates/${certCode.code}/email/`, { method: 'POST' })
      alert('Certificate emailed to your email address!')
    } catch (x) { alert(x.message) } finally { setEmailing(false) }
  }
  const steps = [
    ['Pass the quiz', c.quiz_passed], ['Project approved', c.project_approved],
    ...(c.fee > 0 ? [[`Pay certificate fee (KES ${c.fee})`, c.fee_paid]] : []),
  ]
  if (c.code) {
    const name = `${user.first_name} ${user.last_name}`.trim() || user.email
    return (
      <section className="rounded-2xl border border-zinc-200 bg-white p-6">
        <div id="cert" className="rounded-2xl border-4 border-double border-violet-300 bg-gradient-to-br from-sky-50 to-violet-50 p-8 text-center">
          <img src="/logo.png" alt="Techive" className="mx-auto h-10 w-auto" />
          <p className="mt-4 text-xs font-bold uppercase tracking-[.3em] text-zinc-500">Certificate of completion</p>
          <p className="mt-4 text-sm text-zinc-600">This certifies that</p>
          <p className="font-display text-3xl font-extrabold">{name}</p>
          <p className="mt-3 text-sm text-zinc-600">{content.certificate.wording}</p>
          <p className="font-display text-xl font-extrabold">{data.course.name}</p>
          {content.certificate.signed_by && <p className="mt-4 text-sm text-zinc-600">Signed by {content.certificate.signed_by}</p>}
          <p className="mt-5 text-xs text-zinc-500">Issued {new Date(c.issued_at).toLocaleDateString('en-KE', { dateStyle: 'long' })} · Code {c.code}</p>
          <p className="text-xs text-zinc-500">Verify at {window.location.origin}/verify/{c.code}</p>
          <p className="mt-3 text-xs font-bold uppercase tracking-widest text-zinc-500">{content.certificate.issuer}</p>
        </div>
        <div className="mt-4 flex gap-3">
          <button onClick={() => window.print()} className="btn-dark print:hidden"><Printer size={16} />Print / save as PDF</button>
          {certCode && (
            <>
              <button onClick={downloadCert} disabled={downloading} className="btn-light"><Download size={16} />{downloading ? 'Downloading…' : 'Download PDF'}</button>
              <button onClick={emailCert} disabled={emailing} className="btn-light"><ExternalLink size={16} />{emailing ? 'Sending…' : 'Email to me'}</button>
            </>
          )}
        </div>
        {certCode && (
          <div className="mt-4 rounded-xl bg-zinc-50 p-4">
            <p className="text-sm font-semibold">Certificate Code: <span className="font-mono">{certCode.code}</span></p>
            <p className="mt-1 text-xs text-zinc-500">Verify at: <a href={`/verify/${certCode.code}`} className="text-brand-cyan underline">{window.location.origin}/verify/{certCode.code}</a></p>
          </div>
        )}
      </section>
    )
  }
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6">
      <h2 className="flex items-center gap-2 text-xl font-extrabold"><Award className="text-brand-violet" />Your certificate</h2>
      <ul className="mt-4 space-y-2 text-sm">{steps.map(([t, ok]) => <li key={t} className="flex items-center gap-2">{ok ? <CheckCircle2 size={18} className="text-emerald-500" /> : <Circle size={18} className="text-zinc-300" />}{t}</li>)}</ul>
      {err && <p role="alert" className="mt-3 text-sm text-red-600">{err}</p>}
      {c.fee > 0 && !c.fee_paid && (
        <div className="mt-4">
          <label className="block text-sm font-semibold mb-2">M-Pesa Phone Number</label>
          <input
            type="tel"
            placeholder="0712 345 678 or 254712345678"
            value={mpesaPhone}
            onChange={(e) => setMpesaPhone(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm"
          />
        </div>
      )}
      {showPayTimer && <PayStatusCard status={payStatus} seconds={payTimer} />}
      <div className="mt-5 flex flex-wrap gap-3">
        {c.fee > 0 && !c.fee_paid && (
          <div className="flex flex-wrap gap-2">
            <button onClick={() => payCert('mpesa')} disabled={busy || !mpesaPhone} className="btn-grad relative">
              <div className="flex items-center justify-center gap-2">
                <img src="https://res.cloudinary.com/gfiqfk7x/image/upload/v1797437784/mpesa_logo_q6fgxl.jpg" alt="M-Pesa" className="h-8 w-auto" />
                <div className="text-left">
                  <div className="font-bold text-sm">M-Pesa STK Push</div>
                  <div className="text-xs opacity-80">Prompt on phone</div>
                </div>
              </div>
            </button>
            <button onClick={() => payCert('paystack')} disabled={busy} className="btn-light relative">
              <div className="flex items-center justify-center gap-2">
                <img src="https://res.cloudinary.com/gfiqfk7x/image/upload/v1797437894/paystack_logo_bulhun.png" alt="Paystack" className="h-8 w-auto" />
                <div className="text-left">
                  <div className="font-bold text-sm">Paystack</div>
                  <div className="text-xs text-zinc-500">Card / M-Pesa</div>
                </div>
              </div>
            </button>
          </div>
        )}
        <button onClick={claim} disabled={!c.eligible} className="btn-dark">Get my certificate</button>
      </div>
    </section>
  )
}

export default function Learn() {
  const { slug } = useParams()
  const { user } = useAuth()
  const content = useContent('academy_site')
  const [d, setD] = useState(null)
  const [err, setErr] = useState(null)
  const [cur, setCur] = useState(null)
  const [busy, setBusy] = useState(false)
  const [payErr, setPayErr] = useState('')
  const [payTimer, setPayTimer] = useState(60)
  const [showPayTimer, setShowPayTimer] = useState(false)
  const [payStatus, setPayStatus] = useState(null) // 'waiting' | 'confirmed' | 'failed'
  const [payRef, setPayRef] = useState('')
  const [mpesaPhone, setMpesaPhone] = useState('')
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true')
  const [showConfetti, setShowConfetti] = useState(false)
  useSEO(d?.course.name || 'Learn', '', 'https://academy.techiveitsolution.co.ke/learn/' + slug, '/logo.png', true)

  const load = useCallback(() => api(`/academy/learn/${slug}/`).then(setD).catch(setErr), [slug])
  useEffect(() => { load() }, [load])

  const lessons = d ? d.modules.flatMap((m) => m.lessons) : []
  useEffect(() => { if (d && !cur && !d.locked) setCur((lessons.find((l) => !l.done) || lessons[0] || {}).id || null) }, [d]) // eslint-disable-line react-hooks/exhaustive-deps

  // Dark mode effect
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    localStorage.setItem('darkMode', darkMode.toString())
  }, [darkMode])

  async function pay(purpose, method = 'paystack', phone = '') {
    setBusy(true); setPayErr(''); setPayTimer(60); setPayStatus(null); setPayRef('')
    try {
      const body = { course: slug, purpose, method }
      if (method === 'mpesa' && phone) {
        body.phone = phone
      }
      const r = await api('/academy/payments/checkout/', { method: 'POST', body })
      if (method === 'mpesa') {
        setPayRef(r.reference || '')
        setPayStatus('waiting')
        setShowPayTimer(true)
      } else {
        setShowPayTimer(false)
        window.location.href = r.authorization_url
      }
    } catch (e) { setPayErr(e.message); setShowPayTimer(false); setPayStatus(null); setBusy(false) }
  }

  useEffect(() => {
    if (!showPayTimer || payStatus !== 'waiting' || payTimer <= 0) return
    const interval = setInterval(() => {
      setPayTimer((t) => t - 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [showPayTimer, payStatus, payTimer])

  useEffect(() => {
    if (payStatus === 'waiting' && payTimer <= 0) { setPayStatus('failed'); setBusy(false) }
  }, [payTimer, payStatus])

  // Poll payment status while waiting for M-Pesa confirmation
  useEffect(() => {
    if (payStatus !== 'waiting' || !payRef) return
    const t = setInterval(async () => {
      try {
        const v = await api(`/academy/payments/verify/?reference=${encodeURIComponent(payRef)}`)
        if (v.status === 'success') {
          setPayStatus('confirmed'); setBusy(false)
          setTimeout(() => { setShowPayTimer(false); setPayStatus(null); load() }, 3000)
        } else if (v.status === 'failed') {
          setPayStatus('failed'); setBusy(false)
        }
      } catch { /* keep polling */ }
    }, 3000)
    return () => clearInterval(t)
  }, [payStatus, payRef, load])
  async function complete(id) {
    setBusy(true)
    try {
      await api(`/academy/lessons/${id}/complete/`, { method: 'POST' })
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 3000)
      await load()
    } finally { setBusy(false) }
  }
  const downloadNotes = (id) => downloadFile(`/academy/sessions/${id}/notes/`, `session-${id}-notes.pdf`)

  if (err) return (
    <div className="container-x py-24 text-center"><h1 className="text-2xl font-extrabold">{err.status === 403 ? 'You are not registered for this course' : 'Could not load the course'}</h1>
      <p className="mt-2 text-zinc-600">{err.message}</p><Link to={`/c/${slug}`} className="btn-grad mt-6">View course</Link></div>)
  if (!d) return <div className="container-x py-12"><div className="h-64 animate-pulse rounded-2xl bg-zinc-200" /></div>

  const lesson = lessons.find((l) => l.id === cur)
  const c = d.course

  // Confetti animation
  const Confetti = () => showConfetti && (
    <div className="fixed inset-0 pointer-events-none z-50">
      {Array.from({ length: 50 }).map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-brand-grad rounded-full animate-bounce"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${1 + Math.random() * 2}s`
          }}
        />
      ))}
    </div>
  )

  return (
    <div className={`container-x py-10 ${darkMode ? 'dark' : ''} ${darkMode ? 'bg-zinc-900 text-white' : 'bg-zinc-50 text-ink'}`}>
      {/* Header with streak and dark mode */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          {d.streak && d.streak.current > 0 && (
            <div className="flex items-center gap-1.5 bg-orange-50 text-orange-600 px-3 py-1.5 rounded-full text-sm font-bold">
              <Flame size={16} /> {d.streak.current} day streak
            </div>
          )}
        </div>
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition"
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      <Link to="/dashboard" className="text-sm font-semibold text-zinc-500 hover:text-ink dark:text-zinc-400 dark:hover:text-white">← My learning</Link>
      <h1 className="mt-3 text-3xl font-extrabold">{c.name}</h1>
      <div className="mt-4 max-w-md"><div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"><div className="h-full rounded-full bg-brand-grad" style={{ width: `${d.registration.progress}%` }} /></div><p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{d.registration.progress}% complete</p></div>

      <Confetti />

      {d.announcements?.length > 0 && (
        <section className="mt-6 space-y-3">
          {d.announcements.map((a) => (
            <div key={a.id} className={`rounded-2xl border p-5 ${a.pinned ? 'border-amber-300 bg-amber-50' : 'border-zinc-200 bg-white'}`}>
              <p className="flex items-center gap-2 font-extrabold">{a.pinned && <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">Pinned</span>}{a.title}</p>
              <p className="mt-1 whitespace-pre-line text-sm text-zinc-700">{a.body}</p>
              <p className="mt-2 text-xs text-zinc-400">{a.author_name} · {new Date(a.created_at).toLocaleDateString('en-KE', { dateStyle: 'medium' })}</p>
            </div>
          ))}
        </section>
      )}

      {d.locked && (
        <div className="mt-8 rounded-2xl border border-violet-200 bg-violet-50 p-6">
          <h2 className="flex items-center gap-2 text-xl font-extrabold"><Lock size={20} />Pay the course fee to unlock</h2>
          <p className="mt-2 text-zinc-700">Course fee: <b>KES {Number(c.price).toLocaleString('en-KE')}</b>. {content.payments.note}</p>
          {c.payment_plan && <p className="mt-2 whitespace-pre-line text-sm text-zinc-600">{c.payment_plan}</p>}
          {payErr && <p role="alert" className="mt-3 text-sm font-semibold text-red-600">{payErr}</p>}
          {showPayTimer && <PayStatusCard status={payStatus} seconds={payTimer} />}
          <div className="mt-5">
            <label className="block text-sm font-semibold mb-2">M-Pesa Phone Number</label>
            <input
              type="tel"
              placeholder="0712 345 678 or 254712345678"
              value={mpesaPhone}
              onChange={(e) => setMpesaPhone(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm mb-3"
            />
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button onClick={() => pay('enrollment', 'mpesa', mpesaPhone)} disabled={busy || !mpesaPhone} className="btn-grad !py-3 relative">
              <div className="flex items-center justify-center gap-3">
                <img src="https://res.cloudinary.com/gfiqfk7x/image/upload/v1797437784/mpesa_logo_q6fgxl.jpg" alt="M-Pesa" className="h-10 w-auto" />
                <div className="text-left">
                  <div className="font-bold">M-Pesa STK Push</div>
                  <div className="text-xs opacity-80">Prompt on phone</div>
                </div>
              </div>
            </button>
            <button onClick={() => pay('enrollment', 'paystack')} disabled={busy} className="btn-light !py-3 relative">
              <div className="flex items-center justify-center gap-3">
                <img src="https://res.cloudinary.com/gfiqfk7x/image/upload/v1797437894/paystack_logo_bulhun.png" alt="Paystack" className="h-10 w-auto" />
                <div className="text-left">
                  <div className="font-bold">Paystack</div>
                  <div className="text-xs text-zinc-500">Card / M-Pesa</div>
                </div>
              </div>
            </button>
          </div>
          <p className="mt-3 text-xs text-zinc-500">M-Pesa: Enter your phone number, then enter PIN on your phone when prompted. Paystack: Redirected to Paystack for card or M-Pesa.</p>
        </div>
      )}

      {d.sessions.length > 0 && (
        <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-xl font-extrabold"><Video className="text-brand-cyan" />Live classes (Google Meet)</h2>
          <ul className="mt-4 divide-y divide-zinc-100">
            {d.sessions.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div><p className="font-bold">{s.title}</p><p className="text-sm text-zinc-600">{new Date(s.starts_at).toLocaleString('en-KE', { dateStyle: 'full', timeStyle: 'short' })}</p>{s.notes && <p className="text-sm text-zinc-500">{s.notes}</p>}</div>
                <div className="flex gap-2">
                  {s.meet_url && <a href={s.meet_url} target="_blank" rel="noreferrer" className="btn-grad !px-4 !py-2">Join Meet</a>}
                  {s.recording_url && <a href={s.recording_url} target="_blank" rel="noreferrer" className="btn-light !px-4 !py-2">Recording</a>}
                  {s.has_notes_pdf && <button onClick={() => downloadNotes(s.id)} className="btn-light !px-4 !py-2"><Download size={16} />Notes</button>}
                </div>
              </li>))}
          </ul>
        </section>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
        <nav aria-label="Lessons" className="h-fit rounded-2xl border border-zinc-200 bg-white p-4">
          {d.modules.length === 0 && <p className="p-2 text-sm text-zinc-500">Lessons are being added.</p>}
          {d.modules.map((m) => (
            <div key={m.id} className="mb-3 last:mb-0">
              <div className="px-2 flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">{m.title}</p>
                <span className="text-xs text-zinc-400">{m.completed}/{m.total}</span>
              </div>
              <div className="px-2 mt-1 h-1 bg-zinc-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all" style={{ width: `${m.progress}%` }} />
              </div>
              {m.lessons.map((l) => (
                <div key={l.id} className="mt-1 flex items-center gap-1">
                  <button disabled={d.locked} onClick={() => setCur(l.id)} className={`flex flex-1 items-center gap-2 rounded-xl px-2 py-2 text-left text-sm transition disabled:opacity-50 ${cur === l.id ? 'bg-sky-50 font-bold' : 'hover:bg-zinc-50'}`}>
                    {d.locked ? <Lock size={16} className="shrink-0 text-zinc-300" /> : l.done ? <CheckCircle2 size={16} className="shrink-0 text-emerald-500" /> : l.kind === 'video' ? <Video size={16} className="shrink-0 text-zinc-400" /> : <FileText size={16} className="shrink-0 text-zinc-400" />}
                    <span>{l.title}</span></button>
                  {!d.locked && (
                    <button
                      onClick={async () => {
                        const r = await api(`/academy/lessons/${l.id}/bookmark/`, { method: 'POST' })
                        await load()
                      }}
                      className={`shrink-0 p-1.5 rounded-lg transition ${d.bookmarked_lessons?.includes(l.id) ? 'text-amber-500 bg-amber-50' : 'text-zinc-300 hover:text-amber-500 hover:bg-amber-50'}`}
                      title={d.bookmarked_lessons?.includes(l.id) ? 'Remove bookmark' : 'Bookmark lesson'}
                    >
                      <Bookmark size={14} fill={d.bookmarked_lessons?.includes(l.id) ? 'currentColor' : 'none'} />
                    </button>
                  )}
                </div>))}
            </div>))}
        </nav>
        <div className="space-y-6">
          {lesson ? <LessonView key={lesson.id} lesson={lesson} busy={busy} onDone={() => complete(lesson.id)} /> : !d.locked && <p className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center text-zinc-500">Select a lesson to begin.</p>}
          {!d.locked && <>
            <QuizBox slug={slug} info={d.quiz} reload={load} />
            <ProjectBox key={d.project?.status} slug={slug} course={c} project={d.project} reload={load} />
            <RatingsBox slug={slug} canRate={!d.locked} />
            <CertBox slug={slug} data={d} pay={pay} busy={busy} reload={load} user={user} content={content} showPayTimer={showPayTimer} payTimer={payTimer} payStatus={payStatus} />
            {payErr && <p role="alert" className="text-sm font-semibold text-red-600">{payErr}</p>}
          </>}
          {d.next_course && d.certificate.code && (
            <section className="rounded-2xl bg-gradient-to-br from-sky-100 to-violet-100 p-6"><h2 className="text-xl font-extrabold">Keep going</h2><p className="mt-1 text-zinc-700">Next: <b>{d.next_course.name}</b></p><Link to={`/c/${d.next_course.slug}`} className="btn-grad mt-4">See the advanced course</Link></section>)}
        </div>
      </div>
    </div>
  )
}
