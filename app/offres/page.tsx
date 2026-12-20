import type { Metadata } from 'next'
import { OffreCard } from '@/components/OffreCard'
import { getOffresPubliques } from '@/lib/queries'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'عروض العمرة', description: 'جميع عروض العمرة المتوفرة مع التواريخ والأسعار.' }

export default async function OffresPage() {
  const offres = await getOffresPubliques()
  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="section-title">جميع عروض العمرة</h1>
        <p className="section-subtitle">اختر العرض المناسب لك</p>
        {offres.length === 0 ? (
          <p className="text-center text-gray-600">لا توجد عروض حالياً.</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-8">
            {offres.map((o) => <OffreCard key={o.slug} offre={o} prochain={o.prochain} />)}
          </div>
        )}
      </div>
    </section>
  )
}