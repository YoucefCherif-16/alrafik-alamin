import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MessageCircle } from 'lucide-react'
import { getOffrePublique } from '@/lib/queries'
import { HotelCard } from '@/components/HotelCard'
import { asInclus, asLines, asProgramme } from '@/lib/parse'
import { fmtDate, fmtPrix } from '@/lib/format'
import { dispo } from '@/lib/places'
import { waLink } from '@/lib/site'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const o = await getOffrePublique(slug)
  return o
    ? { title: o.titreAr, description: `${o.titreAr} - ${o.duree} - ${o.hotels}` }
    : { title: 'عرض غير موجود' }
}

export default async function OffreDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const offre = await getOffrePublique(slug)
  if (!offre) notFound()

  const inclus = asInclus(offre.inclus)
  const nonInclus = asLines(offre.nonInclus)
  const programme = asProgramme(offre.programme)

  return (
    <section className="py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary">{offre.titreAr}</h1>
          <div className="flex flex-wrap gap-4 mt-4 text-gray-700">
            <span>⏱️ {offre.duree}</span>
            <span>🏨 {offre.hotels}</span>
            <span>✈️ الانطلاق من {offre.depart}</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-gray-50 rounded-lg p-6 text-center">
              <span className="text-gray-600">ابتداءً من</span>
              <div className="text-5xl font-bold text-primary my-2">{fmtPrix(offre.prix)}</div>
              <span className="text-gray-600">للشخص الواحد</span>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-primary mb-4">📆 الرحلات المتاحة</h2>
              {offre.departs.length === 0 ? (
                <p className="bg-gray-50 p-4 rounded-lg text-gray-700">لا توجد رحلات مبرمجة حالياً. تواصل معنا لمعرفة المواعيد القادمة.</p>
              ) : (
                <div className="space-y-3">
                  {offre.departs.map((d) => {
                    const st = dispo(d.restantes)
                    return (
                      <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-lg shadow-sm border-s-4 border-secondary">
                        <div>
                          <p className="font-semibold">الانطلاق: {fmtDate(d.dateDepart)}</p>
                          <p className="text-gray-600">العودة: {fmtDate(d.dateRetour)}</p>
                          {d.villeDepart && <p className="text-gray-600">الانطلاق من: {d.villeDepart}</p>}
                          {d.prix != null && <p className="font-semibold text-primary">السعر: {fmtPrix(d.prix)} للشخص</p>}
                          {d.note && <p className="text-sm text-gray-600 whitespace-pre-line">{d.note}</p>}
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${st.cls}`}>{st.text}</span>
                        {d.restantes > 0 ? (
                          <Link href={`/reservation?depart=${d.id}`} className="btn-primary">احجز هذه الرحلة</Link>
                        ) : (
                          <span className="text-gray-500">غير متاح</span>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {offre.hotelsLies.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-primary mb-4">🏨 الفنادق</h2>
                <div className="space-y-6">
                  {offre.hotelsLies.map((h) => <HotelCard key={h.id} hotel={h} />)}
                </div>
              </div>
            )}

            {inclus.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-primary mb-4">✅ ما يشمله العرض</h2>
                <div className="space-y-4">
                  {inclus.map((item, idx) => (
                    <div key={idx} className="flex gap-4 bg-white p-4 rounded-lg shadow-sm">
                      <span className="text-2xl">{item.icone}</span>
                      <div>
                        <h3 className="font-semibold text-gray-800">{item.titre}</h3>
                        <p className="text-gray-600">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {nonInclus.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-primary mb-4">❌ ما لا يشمله العرض</h2>
                <ul className="space-y-2">
                  {nonInclus.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-gray-700"><span className="text-red-500">•</span> {item}</li>
                  ))}
                </ul>
              </div>
            )}

            {programme.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-primary mb-4">📅 البرنامج</h2>
                <div className="space-y-3">
                  {programme.map((etape, idx) => (
                    <div key={idx} className="flex gap-4 bg-white p-4 rounded-lg shadow-sm border-s-4 border-secondary">
                      <strong className="text-primary whitespace-nowrap">{etape.jour}</strong>
                      <p className="text-gray-700">{etape.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-24">
              <h3 className="text-xl font-bold text-primary mb-4">كيف تحجز؟</h3>
              <ol className="list-decimal ps-5 space-y-2 text-gray-700 mb-4">
                <li>اختر الرحلة المناسبة واضغط «احجز»</li>
                <li>املأ بيانات المسافرين</li>
                <li>توجه إلى الوكالة للدفع وتقديم الوثائق</li>
              </ol>
              <a href={waLink(`السلام عليكم، أريد الاستفسار عن ${offre.titreAr}`)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 bg-green-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-600 transition w-full">
                <MessageCircle size={20} /> اسأل عن العرض
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}