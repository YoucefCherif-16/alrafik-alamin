'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { fmtDate, fmtPrix } from '@/lib/format'

type Props = {
  departId: string
  offreTitre: string
  prix: number
  dateDepart: string
  dateRetour: string
  restantes: number
}

const KEY = 'resa-draft-v1'
const TTL = 3 * 24 * 3600 * 1000
const inp = 'w-full px-4 py-2 border rounded-lg bg-white'
const blank = () => ({ nom: '', prenom: '', dateNaissance: '', nationalite: '', passeport: '' })
const contactVide = { civilite: 'السيد', nom: '', prenom: '', email: '', telephone: '', typeChambre: 'quadruple' }

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1">{label}</label>
      {children}
    </div>
  )
}

export function ReservationForm(p: Props) {
  const router = useRouter()
  const maxNb = Math.min(9, p.restantes)
  const [c, setC] = useState(contactVide)
  const [nb, setNb] = useState(1)
  const [voy, setVoy] = useState([blank()])
  const [consent, setConsent] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [restored, setRestored] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const total = p.prix * nb

  // استرجاع المسودة (أرقام الجوازات لا تُحفظ لأسباب أمنية)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) {
        const d = JSON.parse(raw)
        if (d && Date.now() - d.t < TTL) {
          const n = Math.min(Math.max(Number(d.nb) || 1, 1), maxNb)
          setC({ ...contactVide, ...(d.c ?? {}) })
          setNb(n)
          setVoy(Array.from({ length: n }, (_, i) => ({ ...blank(), ...(d.voy?.[i] ?? {}), passeport: '' })))
          setRestored(true)
        }
      }
    } catch {}
    setLoaded(true)
  }, [maxNb])

  // حفظ تلقائي
  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), c, nb, voy: voy.map((v) => ({ ...v, passeport: '' })) }))
    } catch {}
  }, [loaded, c, nb, voy])

  const changeNb = (n: number) => {
    setNb(n)
    setVoy((v) => Array.from({ length: n }, (_, i) => v[i] ?? blank()))
  }
  const setV = (i: number, k: string, val: string) =>
    setVoy((v) => v.map((x, j) => (j === i ? { ...x, [k]: val } : x)))

  const reset = () => {
    setC(contactVide)
    setNb(1)
    setVoy([blank()])
    setConsent(false)
    setRestored(false)
    try { localStorage.removeItem(KEY) } catch {}
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...c, departId: p.departId, nombreVoyageurs: nb, voyageurs: voy, consentement: consent }),
      })
      const data = await res.json()
      if (!res.ok || !data.token) throw new Error(data.error || 'حدث خطأ')
      try { localStorage.removeItem(KEY) } catch {}
      router.push(`/reservation/${data.token}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="bg-white p-8 rounded-lg shadow-lg space-y-6">
      {restored && (
        <div className="bg-blue-50 text-blue-900 p-3 rounded-lg text-sm flex flex-wrap items-center justify-between gap-2">
          <span>استرجعنا بياناتك المحفوظة تلقائياً. أرقام جوازات السفر لا تُحفظ لأسباب أمنية، أعد كتابتها.</span>
          <button type="button" onClick={reset} className="underline font-semibold">البدء من جديد</button>
        </div>
      )}

      <div className="bg-primary/5 p-4 rounded-lg border-s-4 border-primary space-y-1">
        <p className="font-semibold">{p.offreTitre}</p>
        <p>الانطلاق: {fmtDate(p.dateDepart)} - العودة: {fmtDate(p.dateRetour)}</p>
        <p>المبلغ الإجمالي: <strong>{fmtPrix(total)}</strong> ({fmtPrix(p.prix)} × {nb})</p>
        <p className="text-sm text-gray-600">لا يوجد دفع عبر الموقع: بعد الحجز تتوجه إلى الوكالة للدفع وتقديم الوثائق.</p>
      </div>

      <h2 className="text-xl font-bold text-primary">بيانات صاحب الحجز</h2>
      <div className="grid md:grid-cols-2 gap-4">
        <Field label="الصفة">
          <select className={inp} value={c.civilite} onChange={(e) => setC({ ...c, civilite: e.target.value })}>
            <option>السيد</option>
            <option>السيدة</option>
          </select>
        </Field>
        <Field label="نوع الغرفة">
          <select className={inp} value={c.typeChambre} onChange={(e) => setC({ ...c, typeChambre: e.target.value })}>
            <option value="double">ثنائية</option>
            <option value="triple">ثلاثية</option>
            <option value="quadruple">رباعية</option>
          </select>
        </Field>
        <Field label="اللقب">
          <input required className={inp} value={c.nom} onChange={(e) => setC({ ...c, nom: e.target.value })} />
        </Field>
        <Field label="الاسم">
          <input required className={inp} value={c.prenom} onChange={(e) => setC({ ...c, prenom: e.target.value })} />
        </Field>
        <Field label="البريد الإلكتروني (لاستلام رسالة التأكيد)">
          <input required type="email" dir="ltr" className={`${inp} text-left`} value={c.email} onChange={(e) => setC({ ...c, email: e.target.value })} />
        </Field>
        <Field label="الهاتف">
          <input required type="tel" dir="ltr" className={`${inp} text-left`} value={c.telephone} onChange={(e) => setC({ ...c, telephone: e.target.value })} />
        </Field>
        <Field label="عدد المسافرين">
          <select className={inp} value={nb} onChange={(e) => changeNb(Number(e.target.value))}>
            {Array.from({ length: maxNb }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </Field>
      </div>

      <h2 className="text-xl font-bold text-primary">بيانات المسافرين</h2>
      {voy.map((v, i) => (
        <div key={i} className="border rounded-lg p-4 space-y-4">
          <h3 className="font-bold text-primary">المسافر {i + 1}{i === 0 ? ' (صاحب الحجز)' : ''}</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {i > 0 && (
              <>
                <Field label="اللقب">
                  <input required className={inp} value={v.nom} onChange={(e) => setV(i, 'nom', e.target.value)} />
                </Field>
                <Field label="الاسم">
                  <input required className={inp} value={v.prenom} onChange={(e) => setV(i, 'prenom', e.target.value)} />
                </Field>
              </>
            )}
            <Field label="تاريخ الميلاد">
              <input required type="date" className={inp} value={v.dateNaissance} onChange={(e) => setV(i, 'dateNaissance', e.target.value)} />
            </Field>
            <Field label="الجنسية">
              <input required className={inp} value={v.nationalite} onChange={(e) => setV(i, 'nationalite', e.target.value)} />
            </Field>
            <Field label="رقم جواز السفر">
              <input required dir="ltr" className={`${inp} text-left`} value={v.passeport} onChange={(e) => setV(i, 'passeport', e.target.value)} />
            </Field>
          </div>
        </div>
      ))}

      <label className="flex items-start gap-3">
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1.5 w-5 h-5" />
        <span>
          أوافق على <Link href="/cgv" target="_blank" className="text-primary underline">الشروط العامة للبيع</Link> و
          <Link href="/confidentialite" target="_blank" className="text-primary underline"> سياسة الخصوصية</Link>
        </span>
      </label>

      {error && <p className="bg-red-50 text-red-700 p-3 rounded-lg">{error}</p>}

      <button type="submit" disabled={loading} className="btn-primary w-full text-center text-lg disabled:opacity-50">
        {loading ? 'جارٍ تسجيل الحجز...' : 'تأكيد الحجز'}
      </button>

      <p className="text-xs text-gray-500 text-center">
        يُحفظ ما كتبته تلقائياً على جهازك، يمكنك الخروج والعودة لاحقاً. <button type="button" onClick={reset} className="underline">مسح كل البيانات</button>
      </p>
    </form>
  )
}