import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { rateLimit, clientIp } from '@/lib/rate-limit'
import { sendAnnuleeEmail, sendAdminAnnulation } from '@/lib/email'

export async function POST(req: Request) {
  if (!rateLimit(`cancel:${clientIp(req)}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ error: 'محاولات كثيرة، حاول لاحقاً.' }, { status: 429 })
  }
  try {
    const { token } = await req.json()
    const r = await prisma.reservation.findUnique({ where: { token: String(token ?? '') } })
    if (!r) return NextResponse.json({ error: 'الحجز غير موجود' }, { status: 404 })
    if (r.statut === 'annulee') return NextResponse.json({ ok: true })

    const upd = await prisma.reservation.update({
      where: { id: r.id },
      data: { statut: 'annulee', annuleePar: 'client' },
      include: { depart: true },
    })
    await Promise.allSettled([sendAnnuleeEmail(upd, 'client'), sendAdminAnnulation(upd)])
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('cancel error:', err)
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 })
  }
}