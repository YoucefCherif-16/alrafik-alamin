import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { rateLimit, clientIp } from '@/lib/rate-limit'
import { sendContactNotification } from '@/lib/email'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const s = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max)

export async function POST(req: Request) {
  if (!rateLimit(`contact:${clientIp(req)}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ error: 'محاولات كثيرة، حاول لاحقاً.' }, { status: 429 })
  }
  try {
    const b = await req.json()
    const m = { nom: s(b.nom, 100), telephone: s(b.telephone, 30), email: s(b.email, 120), contenu: s(b.message, 3000) }
    if (!m.nom || !m.telephone || !m.contenu) {
      return NextResponse.json({ error: 'يرجى ملء جميع الحقول المطلوبة' }, { status: 400 })
    }
    if (!EMAIL_RE.test(m.email)) {
      return NextResponse.json({ error: 'البريد الإلكتروني غير صالح (نحتاجه لنرد عليك)' }, { status: 400 })
    }
    await prisma.message.create({ data: m })
    await sendContactNotification(m).catch(console.error)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('contact error:', err)
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 })
  }
}