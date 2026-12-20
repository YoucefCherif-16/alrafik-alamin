import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdmin } from '@/lib/auth'
import { decrypt } from '@/lib/crypto'
import { STATUTS } from '@/lib/format'

const safe = (v: unknown) => {
  const t = String(v ?? '')
  return /^[=+\-@]/.test(t) ? `'${t}` : t
}
const q = (v: unknown) => `"${safe(v).replace(/"/g, '""')}"`
const day = (d: Date) => d.toISOString().slice(0, 10)

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const list = await prisma.reservation.findMany({
    orderBy: { createdAt: 'desc' },
    include: { depart: true, voyageurs: true },
  })

  const head = ['رقم الحجز', 'تاريخ الحجز', 'الحالة', 'العرض', 'الانطلاق', 'العودة', 'عدد المسافرين', 'الغرفة', 'الإجمالي', 'صاحب الحجز', 'الهاتف', 'البريد', 'المسافرون']
  const rows = list.map((r) =>
    [
      r.reference,
      day(r.createdAt),
      STATUTS[r.statut]?.text ?? r.statut,
      r.offreTitre,
      day(r.depart.dateDepart),
      day(r.depart.dateRetour),
      r.nombreVoyageurs,
      r.typeChambre,
      r.total,
      `${r.civilite} ${r.prenom} ${r.nom}`,
      r.telephone,
      r.email,
      r.voyageurs.map((v) => `${v.prenom} ${v.nom} (${v.nationalite} - جواز: ${decrypt(v.passeportEnc)})`).join(' | '),
    ].map(q).join(',')
  )

  const csv = '\uFEFF' + [head.map(q).join(','), ...rows].join('\r\n')
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="reservations-${day(new Date())}.csv"`,
    },
  })
}