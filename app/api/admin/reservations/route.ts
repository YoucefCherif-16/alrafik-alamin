import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdmin } from '@/lib/auth'
import { sendConfirmeeEmail, sendAnnuleeEmail, sendSupprimeeEmail } from '@/lib/email'

const STATUTS = ['en_attente', 'confirmee', 'annulee']

export async function PATCH(req: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { id, statut } = await req.json()
  if (typeof id !== 'string' || !STATUTS.includes(statut)) {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 })
  }

  const r = await prisma.reservation.update({
    where: { id },
    data: { statut, annuleePar: statut === 'annulee' ? 'admin' : null },
    include: { depart: true },
  })

  let emailed: boolean | null = null
  if (statut === 'confirmee') emailed = (await sendConfirmeeEmail(r)).ok
  if (statut === 'annulee') emailed = (await sendAnnuleeEmail(r, 'admin')).ok

  return NextResponse.json({ ok: true, emailed })
}

export async function DELETE(req: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { id } = await req.json()
  const r = await prisma.reservation.findUnique({ where: { id: String(id ?? '') }, include: { depart: true } })
  if (!r) return NextResponse.json({ error: 'الحجز غير موجود' }, { status: 404 })

  const emailed = (await sendSupprimeeEmail(r)).ok
  await prisma.reservation.delete({ where: { id: r.id } })

  return NextResponse.json({ ok: true, emailed })
}