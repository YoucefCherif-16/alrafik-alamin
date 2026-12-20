'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (res.ok) {
      router.push('/admin/dashboard')
      router.refresh()
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error || 'خطأ في تسجيل الدخول')
      setLoading(false)
    }
  }

  return (
    <section className="py-16">
      <div className="max-w-md mx-auto px-4">
        <div className="flex justify-center mb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.jpg" alt="logo" className="h-24 w-auto" />
        </div>
        <h1 className="section-title">لوحة التحكم</h1>
        <p className="section-subtitle">دخول مسؤولي الوكالة</p>
        <form onSubmit={submit} className="bg-white p-8 rounded-lg shadow-lg space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1">البريد الإلكتروني</label>
            <input type="email" required dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 border rounded-lg text-left" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">كلمة المرور</label>
            <input type="password" required dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2 border rounded-lg text-left" />
          </div>
          {error && <p className="bg-red-50 text-red-700 p-3 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full text-center disabled:opacity-50">
            {loading ? 'جارٍ الدخول...' : 'دخول'}
          </button>
        </form>
      </div>
    </section>
  )
}