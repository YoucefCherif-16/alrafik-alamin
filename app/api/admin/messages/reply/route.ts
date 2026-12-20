import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdmin } from '@/lib/auth'
import { sendReplyEmail } from '@/lib/email'

export async function POST(req: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { id, text } = await req.json()
  const reply = String(text ?? '').trim().slice(0, 5000)
  if (!reply) return NextResponse.json({ error: 'اكتب الرد أولاً' }, { status: 400 })

  const m = await prisma.message.findUnique({ where: { id: String(id ?? '') } })
  if (!m) return NextResponse.json({ error: 'الرسالة غير موجودة' }, { status: 404 })
  if (!m.email) return NextResponse.json({ error: 'لا يوجد بريد لهذا المرسل، استعمل واتساب' }, { status: 400 })

  const res = await sendReplyEmail(m.email, m.nom, m.contenu, reply)
  if (!res.ok) {
    const error =
      res.reason === 'not-configured'
        ? 'البريد غير مُفعّل بعد: أضف SMTP_USER وSMTP_PASS في ملف .env ثم أعد تشغيل الموقع'
        : 'فشل إرسال البريد، تحقق من إعدادات SMTP وحاول مرة أخرى'
    return NextResponse.json({ error }, { status: 502 })
  }

  await prisma.message.update({ where: { id: m.id }, data: { reponse: reply, repondueAt: new Date(), lu: true } })
  return NextResponse.json({ ok: true })
}