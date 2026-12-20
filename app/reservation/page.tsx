import type { Metadata } from 'next'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { activeRes, aujourdhui, restantes } from '@/lib/places'
import { ReservationForm } from '@/components/ReservationForm'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'حجز رحلة العمرة', robots: { index: false } }

export default async function ReservationPage({ searchParams }: { searchParams: Promise<{ depart?: string }> }) {
  const { depart: id } = await searchParams
  const depart = id
    ? await prisma.depart.findUnique({ where: { id }, include: { offre: true, reservations: activeRes } })
    : null
  const left = depart ? restantes(depart) : 0

  if (!depart || !depart.actif || !depart.offre.actif || depart.dateDepart < aujourdhui() || left < 1) {
    return (
      <section className="py-20">
        <div className="max-w-xl mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold text-primary mb-4">هذه الرحلة غير متاحة</h1>
          <p className="text-gray-700 mb-6">قد تكون الأماكن قد اكتملت أو أن الرحلة لم تعد متوفرة. تصفح عروضنا الأخرى.</p>
          <Link href="/offres" className="btn-primary">عروضنا</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="py-12">
      <div className="max-w-3xl mx-auto px-4">
        <h1 className="section-title">حجز رحلة العمرة</h1>
        <p className="section-subtitle">املأ البيانات وسيصلك تأكيد الحجز</p>
        <ReservationForm
          departId={depart.id}
          offreTitre={depart.offre.titreAr}
          prix={depart.prix ?? depart.offre.prix}
          dateDepart={depart.dateDepart.toISOString()}
          dateRetour={depart.dateRetour.toISOString()}
          restantes={left}
        />
      </div>
    </section>
  )
}