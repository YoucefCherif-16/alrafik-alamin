'use client'
import { Fragment, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { fmtDate, fmtPrix, STATUTS, CHAMBRES } from '@/lib/format'

export type Row = {
  id: string
  reference: string
  createdAt: string
  offreTitre: string
  dateDepart: string
  dateRetour: string
  nombreVoyageurs: number
  typeChambre: string
  total: number
  statut: string
  civilite: string
  nom: string
  prenom: string
  email: string
  telephone: string
  voyageurs: { nom: string; prenom: string; dateNaissance: string; nationalite: string; passeport: string }[]
}

export function ReservationsTable({ rows }: { rows: Row[] }) {
  const router = useRouter()
  const [q, setQ] = useState('')
  const [filtre, setFiltre] = useState('all')
  const [open, setOpen] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return rows.filter(
      (r) =>
        (filtre === 'all' || r.statut === filtre) &&
        `${r.reference} ${r.nom} ${r.prenom} ${r.email} ${r.telephone} ${r.offreTitre}`.toLowerCase().includes(needle)
    )
  }, [rows, q, filtre])

  const update = async (id: string, statut: string) => {
    if (statut === 'annulee' && !confirm('إلغاء هذا الحجز؟ سيتم إشعار الزبون بالبريد.')) return
    setBusy(id)
    const res = await fetch('/api/admin/reservations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, statut }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(null)
    if (!res.ok) alert('حدث خطأ أثناء التحديث')
    else if (data.emailed === false) alert('تم التحديث، لكن لم يُرسل بريد للزبون (البريد غير مُفعّل أو فشل الإرسال).')
    router.refresh()
  }

  const remove = async (id: string) => {
    if (!confirm('حذف هذا الحجز نهائياً؟ سيتم إشعار الزبون بالبريد وتعود أماكنه إلى الرحلة.')) return
    setBusy(id)
    const res = await fetch('/api/admin/reservations', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(null)
    if (!res.ok) alert('حدث خطأ أثناء الحذف')
    else if (data.emailed === false) alert('تم الحذف، لكن لم يُرسل بريد للزبون (البريد غير مُفعّل أو فشل الإرسال).')
    router.refresh()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث بالاسم أو الهاتف أو رقم الحجز..." className="px-4 py-2 border rounded-lg flex-1 min-w-[220px] bg-white" />
        <select value={filtre} onChange={(e) => setFiltre(e.target.value)} className="px-4 py-2 border rounded-lg bg-white">
          <option value="all">كل الحالات</option>
          <option value="en_attente">قيد الانتظار</option>
          <option value="confirmee">مؤكد</option>
          <option value="annulee">ملغى</option>
        </select>
        <a href="/api/admin/export" className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-light">تصدير CSV</a>
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-gray-600 py-12">لا توجد حجوزات.</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="w-full text-sm text-start">
            <thead className="bg-primary text-white">
              <tr>
                <th className="p-3 text-start">الحجز</th>
                <th className="p-3 text-start">صاحب الحجز</th>
                <th className="p-3 text-start">الرحلة</th>
                <th className="p-3 text-start">المبلغ</th>
                <th className="p-3 text-start">الحالة</th>
                <th className="p-3 text-start">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const s = STATUTS[r.statut] ?? STATUTS.en_attente
                return (
                  <Fragment key={r.id}>
                    <tr className="border-b align-top">
                      <td className="p-3">
                        <div className="font-semibold" dir="ltr">{r.reference}</div>
                        <div className="text-gray-600">{fmtDate(r.createdAt)}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold">{r.civilite} {r.prenom} {r.nom}</div>
                        <div dir="ltr" className="text-gray-600 text-end">{r.telephone}</div>
                        <div dir="ltr" className="text-gray-600 text-end">{r.email}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold">{r.offreTitre}</div>
                        <div className="text-gray-600">{fmtDate(r.dateDepart)}</div>
                        <div className="text-gray-600">{r.nombreVoyageurs} مسافر - غرفة {CHAMBRES[r.typeChambre] ?? r.typeChambre}</div>
                      </td>
                      <td className="p-3 whitespace-nowrap">{fmtPrix(r.total)}</td>
                      <td className="p-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${s.cls}`}>{s.text}</span>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => setOpen(open === r.id ? null : r.id)} className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300">المسافرون</button>
                          {r.statut !== 'confirmee' && r.statut !== 'annulee' && (
                            <button disabled={busy === r.id} onClick={() => update(r.id, 'confirmee')} className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 disabled:opacity-50">قبول</button>
                          )}
                          {r.statut !== 'annulee' && (
                            <button disabled={busy === r.id} onClick={() => update(r.id, 'annulee')} className="bg-orange-600 text-white px-3 py-1 rounded hover:bg-orange-700 disabled:opacity-50">إلغاء</button>
                          )}
                          <button disabled={busy === r.id} onClick={() => remove(r.id)} className="bg-red-700 text-white px-3 py-1 rounded hover:bg-red-800 disabled:opacity-50">حذف</button>
                        </div>
                      </td>
                    </tr>
                    {open === r.id && (
                      <tr className="bg-gray-50 border-b">
                        <td colSpan={6} className="p-4">
                          <div className="grid md:grid-cols-2 gap-3">
                            {r.voyageurs.map((v, i) => (
                              <div key={i} className="bg-white rounded p-3 shadow-sm">
                                <div className="font-semibold">{i + 1}. {v.prenom} {v.nom}</div>
                                <div className="text-gray-600">الميلاد: {fmtDate(v.dateNaissance)} - الجنسية: {v.nationalite}</div>
                                <div className="text-gray-600">جواز السفر: <span dir="ltr">{v.passeport}</span></div>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}