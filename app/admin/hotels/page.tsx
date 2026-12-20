import { requireAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ConfirmButton } from '@/components/ConfirmButton'
import { PhotoUploader } from '@/components/PhotoUploader'
import { createHotel, updateHotel, deleteHotel, deleteHotelPhoto } from '../hotel-actions'

export const dynamic = 'force-dynamic'

const inp = 'w-full px-3 py-2 border rounded-lg bg-white'

type HotelVals = {
  nom: string
  ville: string
  etoiles: number
  distance: string
  description: string
  mapsQuery: string
  ordre: number
  actif: boolean
}

function HotelFields({ h, offres, selected }: { h?: HotelVals; offres: { id: string; titreAr: string }[]; selected: string[] }) {
  return (
    <div className="grid md:grid-cols-2 gap-3">
      <label className="block"><span className="text-sm font-semibold">اسم الفندق</span>
        <input name="nom" required defaultValue={h?.nom} className={inp} /></label>
      <label className="block"><span className="text-sm font-semibold">المدينة</span>
        <select name="ville" defaultValue={h?.ville ?? 'مكة المكرمة'} className={inp}>
          <option>مكة المكرمة</option>
          <option>المدينة المنورة</option>
        </select></label>
      <label className="block"><span className="text-sm font-semibold">عدد النجوم (0 لإخفائها)</span>
        <input name="etoiles" type="number" min={0} max={5} defaultValue={h?.etoiles ?? 0} className={inp} /></label>
      <label className="block"><span className="text-sm font-semibold">المسافة (مثال: 300 م من الحرم)</span>
        <input name="distance" defaultValue={h?.distance} className={inp} /></label>
      <label className="block md:col-span-2"><span className="text-sm font-semibold">وصف مختصر</span>
        <textarea name="description" rows={3} defaultValue={h?.description} className={inp} /></label>
      <label className="block md:col-span-2">
        <span className="text-sm font-semibold">الخريطة: اكتب اسم الفندق بدقة (يفضّل بالإنجليزية) لتظهر الخريطة، أو الصق رابط Google Maps لزر الفتح فقط (اتركه فارغاً لاستعمال الاسم والمدينة)</span>
        <input name="mapsQuery" dir="ltr" defaultValue={h?.mapsQuery} className={`${inp} text-left`} /></label>
      <label className="block"><span className="text-sm font-semibold">الترتيب (الأصغر أولاً)</span>
        <input name="ordre" type="number" defaultValue={h?.ordre ?? 0} className={inp} /></label>
      <label className="flex items-center gap-2">
        <input name="actif" type="checkbox" defaultChecked={h?.actif ?? true} className="w-5 h-5" />
        <span className="font-semibold">ظاهر في الموقع</span>
      </label>
      <fieldset className="md:col-span-2">
        <legend className="text-sm font-semibold mb-1">العروض التي يظهر فيها هذا الفندق</legend>
        <div className="flex flex-wrap gap-4">
          {offres.map((o) => (
            <label key={o.id} className="flex items-center gap-2">
              <input type="checkbox" name="offreIds" value={o.id} defaultChecked={selected.includes(o.id)} className="w-5 h-5" />
              {o.titreAr}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

export default async function AdminHotelsPage() {
  await requireAdmin()
  const [hotels, offres] = await Promise.all([
    prisma.hotel.findMany({
      orderBy: [{ ordre: 'asc' }, { createdAt: 'asc' }],
      include: { photos: { select: { id: true }, orderBy: { createdAt: 'asc' } }, offres: { select: { id: true } } },
    }),
    prisma.offre.findMany({ orderBy: [{ ordre: 'asc' }, { createdAt: 'asc' }], select: { id: true, titreAr: true } }),
  ])

  return (
    <section className="py-10">
      <div className="max-w-5xl mx-auto px-4 space-y-8">
        <h1 className="text-3xl font-bold text-primary">الفنادق</h1>
        <p className="text-gray-600">أضف صور كل فندق (حتى 12 صورة)، وحدّد العروض التي يظهر فيها. تظهر كل الفنادق أيضاً في صفحة «فنادقنا».</p>

        <details className="bg-white rounded-lg shadow p-4">
          <summary className="font-bold text-primary cursor-pointer">➕ إضافة فندق جديد</summary>
          <form action={createHotel} className="mt-4 space-y-4">
            <HotelFields offres={offres} selected={[]} />
            <button type="submit" className="btn-primary">إضافة الفندق</button>
          </form>
        </details>

        {hotels.map((h) => (
          <div key={h.id} className="bg-white rounded-lg shadow p-6 space-y-5">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h2 className="text-2xl font-bold text-primary">{h.nom}</h2>
              <span className={`px-3 py-1 rounded-full text-sm ${h.actif ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>{h.actif ? 'ظاهر' : 'مخفي'}</span>
            </div>

            <div>
              <h3 className="font-bold mb-2">📷 الصور ({h.photos.length}/12)</h3>
              <div className="flex flex-wrap gap-3 mb-3">
                {h.photos.map((p) => (
                  <form key={p.id} action={deleteHotelPhoto} className="relative">
                    <input type="hidden" name="id" value={p.id} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/hotels/photo/${p.id}`} alt="" className="w-28 h-20 object-cover rounded" />
                    <ConfirmButton message="حذف هذه الصورة؟" className="absolute top-1 end-1 bg-red-600 text-white rounded px-2 text-xs">✕</ConfirmButton>
                  </form>
                ))}
                {h.photos.length === 0 && <p className="text-gray-500">لا توجد صور بعد.</p>}
              </div>
              <PhotoUploader hotelId={h.id} />
            </div>

            <details>
              <summary className="font-bold text-primary cursor-pointer">✏️ تعديل البيانات والخريطة والعروض</summary>
              <form action={updateHotel} className="mt-4 space-y-4">
                <input type="hidden" name="id" value={h.id} />
                <HotelFields h={h} offres={offres} selected={h.offres.map((o) => o.id)} />
                <button type="submit" className="btn-primary">حفظ التعديلات</button>
              </form>
              <form action={deleteHotel} className="mt-3">
                <input type="hidden" name="id" value={h.id} />
                <ConfirmButton message="حذف هذا الفندق وكل صوره؟" className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700">حذف الفندق</ConfirmButton>
              </form>
            </details>
          </div>
        ))}
      </div>
    </section>
  )
}