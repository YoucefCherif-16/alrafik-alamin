import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MessageCircle } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { fmtDate, fmtPrix, STATUTS, CHAMBRES } from '@/lib/format'
import { SITE, telAffiche, waLink } from '@/lib/site'
import { CancelButton } from '@/components/CancelButton'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'حجزي', robots: { index: false } }

export default async function SuiviPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const r = await prisma.reservation.findUnique({
    where: { token },
    include: { depart: true, voyageurs: { select: { nom: true, prenom: true } } },
  })
  if (!r) notFound()

  const st = STATUTS[r.statut] ?? STATUTS.en_attente

  return (
    <section className="py-12">
      <div className="max-w-2xl mx-auto px-4 space-y-6">
        {r.statut === 'en_attente' && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <h1 className="text-2xl font-bold text-green-800 mb-2">✅ تم الحجز بنجاح</h1>
            <p className="text-gray-800">يمكنك الآن التوجه إلى الوكالة من أجل الدفع وتقديم الوثائق المطلوبة.</p>
            <p className="text-gray-700 mt-2">الوثائق المطلوبة: {SITE.documents}</p>
          </div>
        )}
        {r.statut === 'confirmee' && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <h1 className="text-2xl font-bold text-green-800">✅ تم تأكيد حجزك</h1>
          </div>
        )}
        {r.statut === 'annulee' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h1 className="text-2xl font-bold text-red-700">تم إلغاء هذا الحجز</h1>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-primary">تفاصيل الحجز</h2>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${st.cls}`}>{st.text}</span>
          </div>
          <p>رقم الحجز: <strong dir="ltr">{r.reference}</strong></p>
          <p>العرض: {r.offreTitre}</p>
          <p>الانطلاق: {fmtDate(r.depart.dateDepart)} - العودة: {fmtDate(r.depart.dateRetour)}</p>
          <p>نوع الغرفة: {CHAMBRES[r.typeChambre] ?? r.typeChambre}</p>
          <p>المبلغ الإجمالي: <strong>{fmtPrix(r.total)}</strong> (يُدفع في الوكالة)</p>
          <div>
            <p className="font-semibold">المسافرون ({r.nombreVoyageurs}):</p>
            <ul className="list-disc ps-6 text-gray-700">
              {r.voyageurs.map((v, i) => <li key={i}>{v.prenom} {v.nom}</li>)}
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 space-y-3">
          <h2 className="text-xl font-bold text-primary">للتواصل مع الوكالة</h2>
          <p>الهاتف: <strong dir="ltr">{telAffiche()}</strong></p>
          <a href={waLink(`السلام عليكم، بخصوص الحجز ${r.reference}`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-green-500 text-white px-5 py-2 rounded-lg font-semibold hover:bg-green-600">
            <MessageCircle size={18} /> واتساب
          </a>
        </div>

        {r.statut !== 'annulee' && (
          <div className="bg-white rounded-lg shadow p-6 space-y-3">
            <h2 className="text-xl font-bold text-primary">إلغاء الحجز</h2>
            <p className="text-gray-700">يمكنك إلغاء حجزك في أي وقت وستعود الأماكن إلى الرحلة. احتفظ برابط هذه الصفحة.</p>
            <CancelButton token={r.token} />
          </div>
        )}
      </div>
    </section>
  )
}