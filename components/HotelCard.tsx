import { MapPin } from 'lucide-react'

type Hotel = {
  id: string
  nom: string
  ville: string
  etoiles: number
  description: string
  distance: string
  mapsQuery: string
  photos: { id: string }[]
}

function mapInfo(h: Hotel) {
  const raw = h.mapsQuery.trim()
  const isUrl = /^https?:\/\//i.test(raw)
  const q = raw && !isUrl ? raw : `${h.nom} ${h.ville}`
  return {
    embed: isUrl ? null : `https://www.google.com/maps?q=${encodeURIComponent(q)}&hl=ar&output=embed`,
    link: isUrl ? raw : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`,
  }
}

export function HotelCard({ hotel: h }: { hotel: Hotel }) {
  const map = mapInfo(h)
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {h.photos.length > 0 ? (
        <div>
          <div className="flex overflow-x-auto snap-x snap-mandatory">
            {h.photos.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.id} src={`/api/hotels/photo/${p.id}`} alt={h.nom} loading="lazy" className="snap-center shrink-0 w-full h-64 md:h-80 object-cover" />
            ))}
          </div>
          {h.photos.length > 1 && <p className="text-center text-xs text-gray-500 py-1">اسحب لرؤية باقي الصور ({h.photos.length})</p>}
        </div>
      ) : (
        <div className="h-48 bg-gray-100 flex items-center justify-center text-gray-400">الصور ستُضاف قريباً</div>
      )}

      <div className="p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-2xl font-bold text-primary">{h.nom}</h3>
          {h.etoiles > 0 && <span className="text-secondary text-xl" aria-label={`${h.etoiles} نجوم`}>{'★'.repeat(h.etoiles)}</span>}
        </div>
        <p className="text-gray-600 flex items-center gap-2">
          <MapPin size={16} /> {h.ville}{h.distance ? ` - ${h.distance}` : ''}
        </p>
        {h.description && <p className="text-gray-700 leading-loose whitespace-pre-line">{h.description}</p>}

        {map.embed && (
          <iframe
            src={map.embed}
            title={`خريطة ${h.nom}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-64 rounded-lg border-0"
          />
        )}
        <a href={map.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-primary text-white px-5 py-2 rounded-lg hover:bg-primary-light transition">
          <MapPin size={18} /> افتح في خرائط Google
        </a>
      </div>
    </div>
  )
}