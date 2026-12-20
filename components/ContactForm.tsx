'use client'
import { useEffect, useState } from 'react'

const KEY = 'contact-draft-v1'
const TTL = 3 * 24 * 3600 * 1000
const inp = 'w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent'
const empty = { nom: '', telephone: '', email: '', message: '' }

export function ContactForm() {
  const [f, setF] = useState(empty)
  const [loaded, setLoaded] = useState(false)
  const [state, setState] = useState<'idle' | 'loading' | 'ok'>('idle')
  const [error, setError] = useState('')

  // استرجاع المسودة المحفوظة
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) {
        const d = JSON.parse(raw)
        if (d && Date.now() - d.t < TTL && d.f) setF({ ...empty, ...d.f })
      }
    } catch {}
    setLoaded(true)
  }, [])

  // حفظ تلقائي
  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), f }))
    } catch {}
  }, [loaded, f])

  const reset = () => {
    setF(empty)
    try { localStorage.removeItem(KEY) } catch {}
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setState('loading')
    setError('')
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(f),
    })
    if (res.ok) {
      setState('ok')
      reset()
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error || 'حدث خطأ، حاول مرة أخرى')
      setState('idle')
    }
  }

  if (state === 'ok') {
    return <p className="bg-green-50 text-green-800 p-4 rounded-lg">✅ تم إرسال رسالتك. سنرد عليك في أقرب وقت على بريدك الإلكتروني.</p>
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-gray-700 font-semibold mb-2">الاسم الكامل</label>
        <input required className={inp} value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} />
      </div>
      <div>
        <label className="block text-gray-700 font-semibold mb-2">الهاتف</label>
        <input required type="tel" dir="ltr" className={`${inp} text-left`} value={f.telephone} onChange={(e) => setF({ ...f, telephone: e.target.value })} />
      </div>
      <div>
        <label className="block text-gray-700 font-semibold mb-2">البريد الإلكتروني (سنرد عليك عليه)</label>
        <input required type="email" dir="ltr" className={`${inp} text-left`} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      </div>
      <div>
        <label className="block text-gray-700 font-semibold mb-2">الرسالة</label>
        <textarea required rows={5} className={inp} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
      </div>
      {error && <p className="bg-red-50 text-red-700 p-3 rounded-lg">{error}</p>}
      <button type="submit" disabled={state === 'loading'} className="btn-primary w-full text-center disabled:opacity-50">
        {state === 'loading' ? 'جارٍ الإرسال...' : 'إرسال الرسالة'}
      </button>
      <p className="text-xs text-gray-500 text-center">
        يُحفظ ما كتبته تلقائياً على جهازك، يمكنك الخروج والعودة لاحقاً. <button type="button" onClick={reset} className="underline">مسح</button>
      </p>
    </form>
  )
}