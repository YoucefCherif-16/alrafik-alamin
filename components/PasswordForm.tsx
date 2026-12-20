'use client'
import { useState } from 'react'

const inp = 'w-full px-4 py-2 border rounded-lg'

export function PasswordForm() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMsg(null)
    const res = await fetch('/api/admin/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ current, next }),
    })
    const data = await res.json().catch(() => ({}))
    setMsg({ ok: res.ok, text: res.ok ? 'تم تغيير كلمة المرور' : data.error || 'حدث خطأ' })
    if (res.ok) { setCurrent(''); setNext('') }
    setLoading(false)
  }

  return (
    <form onSubmit={submit} className="bg-white p-6 rounded-lg shadow space-y-4 max-w-md">
      <div>
        <label className="block text-sm font-semibold mb-1">كلمة المرور الحالية</label>
        <input type="password" required className={inp} value={current} onChange={(e) => setCurrent(e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-semibold mb-1">كلمة المرور الجديدة (8 أحرف على الأقل)</label>
        <input type="password" required minLength={8} className={inp} value={next} onChange={(e) => setNext(e.target.value)} />
      </div>
      {msg && <p className={`p-3 rounded-lg ${msg.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}
      <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">{loading ? '...' : 'حفظ'}</button>
    </form>
  )
}