'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function CancelButton({ token }: { token: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const cancel = async () => {
    if (!confirm('هل أنت متأكد من إلغاء هذا الحجز؟')) return
    setLoading(true)
    setError('')
    const res = await fetch('/api/reservations/cancel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
    if (res.ok) {
      router.refresh()
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error || 'حدث خطأ، حاول مرة أخرى')
      setLoading(false)
    }
  }

  return (
    <div>
      <button onClick={cancel} disabled={loading} className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 disabled:opacity-50">
        {loading ? 'جارٍ الإلغاء...' : 'إلغاء الحجز'}
      </button>
      {error && <p className="text-red-700 mt-2">{error}</p>}
    </div>
  )
}