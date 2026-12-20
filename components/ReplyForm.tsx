'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function ReplyForm({ id }: { id: string }) {
  const router = useRouter()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const send = async () => {
    setBusy(true)
    setMsg(null)
    const res = await fetch('/api/admin/messages/reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, text }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (res.ok) {
      setText('')
      setMsg({ ok: true, text: '✅ تم إرسال الرد إلى بريد المرسل' })
      router.refresh()
    } else {
      setMsg({ ok: false, text: data.error || 'حدث خطأ' })
    }
  }

  return (
    <div className="space-y-2">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        placeholder="اكتب ردك هنا... سيصل إلى بريد المرسل من بريد الوكالة"
        className="w-full px-3 py-2 border rounded-lg bg-white"
      />
      <button onClick={send} disabled={busy || !text.trim()} className="bg-primary text-white px-5 py-2 rounded-lg hover:bg-primary-light disabled:opacity-50">
        {busy ? 'جارٍ الإرسال...' : '📧 إرسال الرد بالبريد'}
      </button>
      {msg && <p className={`p-2 rounded-lg text-sm ${msg.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}
    </div>
  )
}