import type { Offre } from '@prisma/client'
import { requireAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { activeRes, pris, restantes } from '@/lib/places'
import { asInclus, asLines, asProgramme, inclusToText, linesToText, progToText } from '@/lib/parse'
import { fmtDate } from '@/lib/format'
import { ConfirmButton } from '@/components/ConfirmButton'
import { createOffre, updateOffre, createDepart, updateDepart, deleteDepart } from '../actions'

export const dynamic = 'force-dynamic'

const inp = 'w-full px-3 py-2 border rounded-lg bg-white'
const iso = (d: Date) => d.toISOString().slice(0, 10)

function OffreFields({ o }: { o?: Offre }) {
  return (
    <div className="grid md:grid-cols-2 gap-3">
      {!o && (
        <label className="block md:col-span-2">
          <span className="text-sm font-semibold">المعرّف في الرابط (لاتيني، مثال: omra-janvier)</span>
          <input name="slug" required dir="ltr" pattern="[a-z0-9\-]+" className={`${inp} text-left`} />
        </label>
      )}
      <label className="block"><span className="text-sm font-semibold">عنوان العرض</span>
        <input name="titreAr" required defaultValue={o?.titreAr} className={inp} /></label>
      <label className="block"><span className="text-sm font-semibold">الشارة (مثال: الأكثر طلباً)</span>
        <input name="badge" defaultValue={o?.badge} className={inp} /></label>
      <label className="block"><span className="text-sm font-semibold">لون الشارة</span>
        <select name="badgeType" defaultValue={o?.badgeType ?? 'economique'} className={inp}>
          <option value="economique">اقتصادي (أخضر)</option>
          <option value="best-seller">الأكثر طلباً (ذهبي)</option>
          <option value="vip">VIP (بني)</option>
        </select></label>
      <label className="block"><span className="text-sm font-semibold">المدة (مثال: 14 يوماً)</span>
        <input name="duree" required defaultValue={o?.duree} className={inp} /></label>
      <label className="block"><span className="text-sm font-semibold">الفنادق (وصف مختصر)</span>
        <input name="hotels" required defaultValue={o?.hotels} className={inp} /></label>
      <label className="block"><span className="text-sm font-semibold">الانطلاق من</span>
        <input name="depart" required defaultValue={o?.depart} className={inp} /></label>
      <label className="block"><span className="text-sm font-semibold">السعر الأساسي للشخص (دج)</span>
        <input name="prix" type="number" min={0} required defaultValue={o?.prix} className={inp} /></label>
      <label className="block"><span className="text-sm font-semibold">الترتيب (الأصغر أولاً)</span>
        <input name="ordre" type="number" defaultValue={o?.ordre ?? 0} className={inp} /></label>
      <label className="flex items-center gap-2 md:col-span-2">
        <input name="actif" type="checkbox" defaultChecked={o?.actif ?? true} className="w-5 h-5" />
        <span className="font-semibold">العرض ظاهر في الموقع</span>
      </label>
      <label className="block md:col-span-2"><span className="text-sm font-semibold">ما يشمله العرض (سطر لكل بند: رمز|العنوان|الوصف)</span>
        <textarea name="inclus" rows={6} defaultValue={o ? inclusToText(asInclus(o.inclus)) : ''} className={inp} /></label>
      <label className="block md:col-span-2"><span className="text-sm font-semibold">ما لا يشمله (سطر لكل بند)</span>
        <textarea name="nonInclus" rows={3} defaultValue={o ? linesToText(asLines(o.nonInclus)) : ''} className={inp} /></label>
      <label className="block md:col-span-2"><span className="text-sm font-semibold">البرنامج (سطر لكل مرحلة: اليوم|الوصف)</span>
        <textarea name="programme" rows={5} defaultValue={o ? progToText(asProgramme(o.programme)) : ''} className={inp} /></label>
    </div>
  )
}

export default async function AdminOffresPage() {
  await requireAdmin()
  const offres = await prisma.offre.findMany({
    orderBy: [{ ordre: 'asc' }, { createdAt: 'asc' }],
    include: { departs: { orderBy: { dateDepart: 'asc' }, include: { reservations: activeRes } } },
  })
  const choix = offres.map((o) => ({ id: o.id, titreAr: o.titreAr }))

  return (
    <section className="py-10">
      <div className="max-w-5xl mx-auto px-4 space-y-8">
        <h1 className="text-3xl font-bold text-primary">العروض والرحلات</h1>
        <p className="text-gray-600">لكل رحلة يمكنك تعديل كل شيء: التواريخ، الأماكن (الإجمالي أو المتبقي)، سعر خاص بالرحلة، مدينة الانطلاق، ملاحظة للزبون، أو نقلها إلى عرض آخر. الأماكن المتبقية تتناقص تلقائياً مع كل حجز وتعود عند الإلغاء.</p>

        <details className="bg-white rounded-lg shadow p-4">
          <summary className="font-bold text-primary cursor-pointer">➕ إضافة عرض جديد</summary>
          <form action={createOffre} className="mt-4 space-y-4">
            <OffreFields />
            <button type="submit" className="btn-primary">إنشاء العرض</button>
          </form>
        </details>

        {offres.map((o) => (
          <div key={o.id} className="bg-white rounded-lg shadow p-6 space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h2 className="text-2xl font-bold text-primary">{o.titreAr}</h2>
              <span className={`px-3 py-1 rounded-full text-sm ${o.actif ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>{o.actif ? 'ظاهر' : 'مخفي'}</span>
            </div>

            <div>
              <h3 className="font-bold mb-3">📆 الرحلات</h3>
              <div className="space-y-4">
                {o.departs.length === 0 && <p className="text-gray-600">لا توجد رحلات بعد.</p>}
                {o.departs.map((d) => (
                  <div key={d.id} className="border rounded-lg p-4 bg-gray-50 space-y-3">
                    <p className="text-sm text-gray-700">
                      {fmtDate(d.dateDepart)} ← {fmtDate(d.dateRetour)} | محجوز: <strong>{pris(d)}</strong> | المتبقي: <strong>{restantes(d)}</strong>
                    </p>
                    <form action={updateDepart} className="space-y-3">
                      <input type="hidden" name="id" value={d.id} />
                      <input type="hidden" name="restantesInit" value={restantes(d)} />
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <label className="block"><span className="text-xs">الانطلاق</span>
                          <input type="date" name="dateDepart" required defaultValue={iso(d.dateDepart)} className={inp} /></label>
                        <label className="block"><span className="text-xs">العودة</span>
                          <input type="date" name="dateRetour" required defaultValue={iso(d.dateRetour)} className={inp} /></label>
                        <label className="block"><span className="text-xs">إجمالي الأماكن</span>
                          <input type="number" min={0} name="placesTotal" required defaultValue={d.placesTotal} className={inp} /></label>
                        <label className="block"><span className="text-xs">المتبقي (تعديل مباشر)</span>
                          <input type="number" min={0} name="restantes" defaultValue={restantes(d)} className={inp} /></label>
                        <label className="block"><span className="text-xs">سعر الرحلة (فارغ = سعر العرض)</span>
                          <input type="number" min={0} name="prix" defaultValue={d.prix ?? ''} placeholder={String(o.prix)} className={inp} /></label>
                        <label className="block"><span className="text-xs">مدينة الانطلاق (فارغ = مدينة العرض)</span>
                          <input name="villeDepart" defaultValue={d.villeDepart} placeholder={o.depart} className={inp} /></label>
                        <label className="block"><span className="text-xs">العرض التابعة له</span>
                          <select name="offreId" defaultValue={o.id} className={inp}>
                            {choix.map((c) => <option key={c.id} value={c.id}>{c.titreAr}</option>)}
                          </select></label>
                        <label className="flex items-center gap-2 pt-5">
                          <input type="checkbox" name="actif" defaultChecked={d.actif} className="w-5 h-5" />
                          <span className="text-sm">ظاهرة في الموقع</span>
                        </label>
                      </div>
                      <label className="block"><span className="text-xs">ملاحظة تظهر للزبون (اختياري)</span>
                        <textarea name="note" rows={2} defaultValue={d.note} className={inp} /></label>
                      <button type="submit" className="bg-primary text-white px-5 py-2 rounded-lg hover:bg-primary-light">حفظ التعديلات</button>
                    </form>
                    <form action={deleteDepart}>
                      <input type="hidden" name="id" value={d.id} />
                      <ConfirmButton message="حذف هذه الرحلة؟ إن كانت لها حجوزات فسيتم إخفاؤها فقط." className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700">حذف الرحلة</ConfirmButton>
                    </form>
                  </div>
                ))}
              </div>

              <form action={createDepart} className="mt-4 border-t pt-4 space-y-3">
                <h4 className="font-semibold">➕ إضافة رحلة</h4>
                <input type="hidden" name="offreId" value={o.id} />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <label className="block"><span className="text-xs">الانطلاق</span>
                    <input type="date" name="dateDepart" required className={inp} /></label>
                  <label className="block"><span className="text-xs">العودة</span>
                    <input type="date" name="dateRetour" required className={inp} /></label>
                  <label className="block"><span className="text-xs">إجمالي الأماكن</span>
                    <input type="number" min={0} name="placesTotal" required className={inp} /></label>
                  <label className="block"><span className="text-xs">سعر الرحلة (فارغ = سعر العرض)</span>
                    <input type="number" min={0} name="prix" placeholder={String(o.prix)} className={inp} /></label>
                  <label className="block md:col-span-2"><span className="text-xs">مدينة الانطلاق (فارغ = مدينة العرض)</span>
                    <input name="villeDepart" placeholder={o.depart} className={inp} /></label>
                  <label className="block md:col-span-2"><span className="text-xs">ملاحظة للزبون (اختياري)</span>
                    <input name="note" className={inp} /></label>
                </div>
                <button type="submit" className="btn-primary">➕ إضافة الرحلة</button>
              </form>
            </div>

            <details>
              <summary className="font-bold text-primary cursor-pointer">✏️ تعديل بيانات العرض</summary>
              <form action={updateOffre} className="mt-4 space-y-4">
                <input type="hidden" name="id" value={o.id} />
                <OffreFields o={o} />
                <button type="submit" className="btn-primary">حفظ التعديلات</button>
              </form>
            </details>
          </div>
        ))}
      </div>
    </section>
  )
}