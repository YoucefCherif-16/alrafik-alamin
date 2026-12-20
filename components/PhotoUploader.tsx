'use client'
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

// تصغير الصورة قبل الرفع (أقصى بعد 1600px) لتبقى القاعدة خفيفة
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * scale)
  const h = Math.round(bmp.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h)
  return new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error('تعذر معالجة الصورة'))), 'image/jpeg', 0.82)
  )
}

export function PhotoUploader({ hotelId }: { hotelId: string }) {
  const router = useRouter()
  const ref = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const onChange = async () => {
    const files = Array.from(ref.current?.files ?? [])
    if (files.length === 0) return
    setBusy(true)
    setMsg('')
    try {
      const fd = new FormData()
      fd.append('hotelId', hotelId)
      for (const f of files) fd.append('photos', await shrink(f), 'photo.jpg')
      const res = await fetch('/api/admin/hotels/photos', { method: 'POST', body: fd })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'فشل الرفع')
      setMsg(`✅ تم رفع ${data.count} صورة`)
      router.refresh()
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'فشل الرفع')
    } finally {
      setBusy(false)
      if (ref.current) ref.current.value = ''
    }
  }

  return (
    <div className="space-y-2">
      <label className="inline-block bg-primary text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-primary-light">
        {busy ? 'جارٍ الرفع...' : '📷 رفع صور'}
        <input ref={ref} type="file" accept="image/*" multiple disabled={busy} onChange={onChange} className="hidden" />
      </label>
      {msg && <p className="text-sm">{msg}</p>}
    </div>
  )
}