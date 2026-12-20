import { NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { encrypt } from '@/lib/crypto'
import { rateLimit, clientIp } from '@/lib/rate-limit'
import { aujourdhui, pris } from '@/lib/places'
import { sendReservationEmail, sendAdminNewReservation } from '@/lib/email'

const CHAMBRES = ['double', 'triple', 'quadruple']
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const s = (v: unknown, max = 120) => String(v ?? '').trim().slice(0, max)
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status })

export async function POST(req: Request) {
  if (!rateLimit(`resa:${clientIp(req)}`, 6, 60 * 60 * 1000)) {
    return bad('محاولات كثيرة، حاول لاحقاً.', 429)
  }
  try {
    const b = await req.json()
    const nb = Number(b.nombreVoyageurs)
    if (!Number.isInteger(nb) || nb < 1 || nb > 9) return bad('عدد المسافرين غير صالح')

    const nom = s(b.nom)
    const prenom = s(b.prenom)
    const email = s(b.email)
    const telephone = s(b.telephone, 30)
    const civilite = b.civilite === 'السيدة' ? 'السيدة' : 'السيد'
    const typeChambre = CHAMBRES.includes(b.typeChambre) ? b.typeChambre : 'quadruple'

    if (!nom || !prenom || !telephone) return bad('يرجى إكمال بيانات صاحب الحجز')
    if (!EMAIL_RE.test(email)) return bad('البريد الإلكتروني غير صالح')
    if (b.consentement !== true) return bad('يجب الموافقة على الشروط وسياسة الخصوصية')

    const raw: Record<string, unknown>[] = Array.isArray(b.voyageurs) ? b.voyageurs : []
    if (raw.length !== nb) return bad('بيانات المسافرين غير مكتملة')

    const voyageurs = raw.map((v, i) => ({
      nom: i === 0 ? nom : s(v.nom),
      prenom: i === 0 ? prenom : s(v.prenom),
      dateNaissance: new Date(s(v.dateNaissance, 10)),
      nationalite: s(v.nationalite, 60),
      passeport: s(v.passeport, 30),
    }))
    if (voyageurs.some((v) => !v.nom || !v.prenom || !v.nationalite || !v.passeport || isNaN(v.dateNaissance.getTime()))) {
      return bad('يرجى إكمال بيانات كل المسافرين')
    }

    const reference = 'RA-' + randomBytes(4).toString('hex').toUpperCase()
    const token = randomBytes(16).toString('hex')

    const resa = await prisma.$transaction(
      async (tx) => {
        const depart = await tx.depart.findUnique({
          where: { id: s(b.departId, 40) },
          include: { offre: true, reservations: { where: { statut: { not: 'annulee' } }, select: { nombreVoyageurs: true } } },
        })
        if (!depart || !depart.actif || !depart.offre.actif || depart.dateDepart < aujourdhui()) {
          throw new Error('INDISPONIBLE')
        }
        if (depart.placesTotal - pris(depart) < nb) throw new Error('COMPLET')

        return tx.reservation.create({
          data: {
            reference,
            token,
            departId: depart.id,
            offreSlug: depart.offre.slug,
            offreTitre: depart.offre.titreAr,
            prixUnitaire: depart.prix ?? depart.offre.prix,
            total: (depart.prix ?? depart.offre.prix) * nb,
            civilite,
            nom,
            prenom,
            email,
            telephone,
            typeChambre,
            nombreVoyageurs: nb,
            consentement: true,
            voyageurs: {
              create: voyageurs.map((v) => ({
                nom: v.nom,
                prenom: v.prenom,
                dateNaissance: v.dateNaissance,
                nationalite: v.nationalite,
                passeportEnc: encrypt(v.passeport),
              })),
            },
          },
          include: { depart: true },
        })
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    )

    await Promise.allSettled([sendReservationEmail(resa), sendAdminNewReservation(resa)])
    return NextResponse.json({ token: resa.token })
  } catch (err) {
    const msg = err instanceof Error ? err.message : ''
    if (msg === 'INDISPONIBLE') return bad('هذه الرحلة غير متاحة', 409)
    if (msg === 'COMPLET') return bad('لا تتوفر أماكن كافية في هذه الرحلة', 409)
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2034') {
      return bad('ضغط على الطلبات، أعد المحاولة', 409)
    }
    console.error('reservation error:', err)
    return bad('خطأ في الخادم، حاول مرة أخرى', 500)
  }
}