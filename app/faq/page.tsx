import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'الأسئلة الشائعة' }

const faq = [
  ['كيف أحجز رحلة؟', 'اختر العرض والرحلة المناسبة، ثم املأ استمارة الحجز ببيانات المسافرين. ستصلك رسالة تأكيد وتتوجه بعدها إلى الوكالة.'],
  ['هل أدفع عبر الموقع؟', 'لا. الحجز على الموقع لا يتطلب أي دفع، ويتم الدفع وتقديم الوثائق في الوكالة.'],
  ['ما الوثائق المطلوبة؟', 'جواز السفر ساري المفعول وباقي الوثائق التي سنبلغك بها عند زيارتك للوكالة.'],
  ['كيف ألغي حجزي؟', 'من رابط متابعة الحجز الذي وصلك في رسالة التأكيد، أو بالتواصل معنا هاتفياً أو عبر واتساب.'],
  ['كيف أعرف عدد الأماكن المتبقية؟', 'يظهر في صفحة كل عرض بجانب تاريخ كل رحلة، ويتحدث تلقائياً مع كل حجز.'],
  ['هل يمكنني حجز أكثر من مسافر؟', 'نعم، يمكنك حجز عدة مسافرين في نفس الحجز بإدخال بيانات كل واحد منهم.'],
]

export default function FaqPage() {
  return (
    <section className="py-16">
      <div className="max-w-3xl mx-auto px-4">
        <h1 className="section-title">الأسئلة الشائعة</h1>
        <p className="section-subtitle">إجابات سريعة عن أكثر الأسئلة تكراراً</p>
        <div className="space-y-3">
          {faq.map(([q, a]) => (
            <details key={q} className="bg-white rounded-lg shadow p-4">
              <summary className="font-semibold text-primary cursor-pointer">{q}</summary>
              <p className="mt-3 text-gray-700 leading-loose">{a}</p>
            </details>
          ))}
        </div>
        <p className="text-center mt-8 text-gray-700">لم تجد جوابك؟ <Link href="/contact" className="text-primary underline">تواصل معنا</Link></p>
      </div>
    </section>
  )
}