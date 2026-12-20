import Link from 'next/link'
import { fmtDate, fmtPrix } from '@/lib/format'
import { dispo } from '@/lib/places'

const badgeColors: Record<string, string> = {
  economique: 'bg-primary text-white',
  'best-seller': 'bg-secondary text-gray-800',
  vip: 'bg-amber-800 text-white',
}

type Props = {
  offre: { slug: string; titreAr: string; badge: string; badgeType: string; duree: string; hotels: string; depart: string; prix: number }
  prochain: { dateDepart: Date; restantes: number } | null
}

export function OffreCard({ offre, prochain }: Props) {
  const d = prochain ? dispo(prochain.restantes) : null
  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 relative animate-fade-up transition-all hover:-translate-y-1 hover:shadow-2xl ${offre.badgeType === 'best-seller' ? 'ring-4 ring-secondary' : ''}`}>
      {offre.badge && (
        <div className={`absolute -top-3 end-5 px-4 py-1 rounded-full text-sm font-semibold ${badgeColors[offre.badgeType] ?? badgeColors.economique}`}>{offre.badge}</div>
      )}
      <h3 className="text-2xl font-bold text-primary mt-2 mb-4">{offre.titreAr}</h3>
      <div className="space-y-2 mb-4 text-gray-700">
        <p><strong>المدة:</strong> {offre.duree}</p>
        <p><strong>الفنادق:</strong> {offre.hotels}</p>
        <p><strong>الانطلاق من:</strong> {offre.depart}</p>
      </div>
      <div className="bg-gray-50 rounded-lg p-4 text-center my-4">
        <span className="block text-sm text-gray-600">ابتداءً من (للشخص)</span>
        <span className="text-4xl font-bold text-primary">{fmtPrix(offre.prix)}</span>
      </div>
      {prochain && d ? (
        <div className="text-center mb-4">
          <p className="text-sm text-gray-600 mb-2">أقرب رحلة: {fmtDate(prochain.dateDepart)}</p>
          <span className={`inline-block px-4 py-1 rounded-lg font-semibold ${d.cls}`}>{d.text}</span>
        </div>
      ) : (
        <div className="text-center py-2 rounded-lg mb-4 font-semibold bg-gray-100 text-gray-600">لا توجد رحلات متاحة حالياً</div>
      )}
      <Link href={`/offres/${offre.slug}`} className="btn-primary w-full text-center block">عرض التفاصيل</Link>
    </div>
  )
}