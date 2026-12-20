import type { Metadata } from 'next'
import { SITE, telAffiche } from '@/lib/site'

export const metadata: Metadata = { title: 'الإشعار القانوني' }

export default function MentionsPage() {
  return (
    <section className="py-12">
      <div className="max-w-4xl mx-auto px-4 bg-white p-8 md:p-12 rounded-lg shadow-lg space-y-6 text-gray-700 leading-loose">
        <h1 className="text-4xl font-bold text-primary mb-4">الإشعار القانوني</h1>
        <div>
          <h2 className="text-xl font-bold text-primary">صاحب الموقع</h2>
          <p>وكالة {SITE.nom} ({SITE.nomLatin})</p>
          <p>الهاتف: <span dir="ltr">{telAffiche()}</span></p>
          {SITE.email && <p>البريد: <span dir="ltr">{SITE.email}</span></p>}
          {SITE.adresse && <p>العنوان: {SITE.adresse}</p>}
          {SITE.licence && <p>الرخصة / السجل التجاري: {SITE.licence}</p>}
        </div>
        <div>
          <h2 className="text-xl font-bold text-primary">الملكية الفكرية</h2>
          <p>جميع محتويات الموقع (نصوص، تصميم، شعارات) ملك للوكالة، ويمنع نسخها أو إعادة نشرها دون إذن.</p>
        </div>
        <div>
          <h2 className="text-xl font-bold text-primary">المسؤولية</h2>
          <p>نبذل جهدنا لضمان دقة المعلومات المنشورة، وقد تتغير الأسعار والتواريخ والأماكن المتاحة؛ المعتمد هو ما يتم تأكيده في الوكالة.</p>
        </div>
      </div>
    </section>
  )
}