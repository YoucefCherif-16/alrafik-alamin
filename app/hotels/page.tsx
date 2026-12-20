import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { HotelCard } from '@/components/HotelCard'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'فنادقنا', description: 'الفنادق التي نتعامل معها في مكة المكرمة والمدينة المنورة، مع الصور والخرائط.' }

export default async function HotelsPage() {
  const hotels = await prisma.hotel.findMany({
    where: { actif: true },
    orderBy: [{ ordre: 'asc' }, { createdAt: 'asc' }],
    include: { photos: { select: { id: true }, orderBy: { createdAt: 'asc' } } },
  })
  return (
    <section className="py-16">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="section-title">فنادقنا</h1>
        <p className="section-subtitle">فنادق مختارة بالقرب من الحرم</p>
        {hotels.length === 0 ? (
          <p className="text-center text-gray-600">سيتم عرض الفنادق قريباً.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {hotels.map((h) => <HotelCard key={h.id} hotel={h} />)}
          </div>
        )}
      </div>
    </section>
  )
}