import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { CheckCircle2, XCircle, Award } from 'lucide-react'
import { api } from '../lib/api'
import { useSEO } from '../components/ui'

export default function VerifyCertificate() {
  const { code } = useParams()
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(true)
  useSEO('Verify Certificate', '', `https://academy.techiveitsolution.co.ke/verify/${code}`, '/logo.png', true)

  const load = async () => {
    try {
      const r = await api(`/academy/certificates/verify/${code}/`)
      setData(r)
    } catch (x) {
      setErr(x.message || 'Certificate not found')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container-x py-24 text-center">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-brand-grad border-t-transparent" />
        <p className="mt-4 text-zinc-500">Verifying certificate…</p>
      </div>
    )
  }

  if (err || !data?.valid) {
    return (
      <div className="container-x py-24 text-center">
        <XCircle size={64} className="mx-auto text-red-500" />
        <h1 className="mt-4 text-2xl font-extrabold">Certificate Not Found</h1>
        <p className="mt-2 text-zinc-600">{err || 'This certificate code is not valid.'}</p>
      </div>
    )
  }

  return (
    <div className="container-x py-24">
      <div className="mx-auto max-w-2xl rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
        <CheckCircle2 size={64} className="mx-auto text-emerald-500" />
        <h1 className="mt-4 text-3xl font-extrabold">Certificate Verified</h1>
        <p className="mt-2 text-zinc-600">This certificate is authentic and has been issued by Techive Academy.</p>

        <div className="mt-8 space-y-4 rounded-xl bg-zinc-50 p-6">
          <div className="flex justify-between border-b border-zinc-200 pb-3">
            <span className="text-sm text-zinc-500">Student Name</span>
            <span className="font-semibold">{data.student_name}</span>
          </div>
          <div className="flex justify-between border-b border-zinc-200 pb-3">
            <span className="text-sm text-zinc-500">Course</span>
            <span className="font-semibold">{data.course_name}</span>
          </div>
          <div className="flex justify-between border-b border-zinc-200 pb-3">
            <span className="text-sm text-zinc-500">Certificate Code</span>
            <span className="font-mono font-bold">{data.code}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-zinc-500">Issued Date</span>
            <span className="font-semibold">{new Date(data.issued_at).toLocaleDateString('en-KE', { dateStyle: 'long' })}</span>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-sm text-zinc-500">
          <Award size={16} />
          <span>Techive Academy • Verified Certificate</span>
        </div>
      </div>
    </div>
  )
}
