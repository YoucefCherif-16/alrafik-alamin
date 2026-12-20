import { Hero } from '@/components/Hero'
import { Reassurance } from '@/components/Reassurance'
import { OffreCard } from '@/components/OffreCard'
import { getOffresPubliques } from '@/lib/queries'
import { Handshake, Users, Building } from 'lucide-react'

export const dynamic = 'force-dynamic'

const pourquoi = [
  { icon: Handshake, titre: 'الثقة والشفافية', description: 'نوضح لك بالتفصيل ما يشمله العرض وما لا يشمله.' },
  { icon: Users, titre: 'مرافقة إنسانية', description: 'مرشد ديني يرافقك من الانطلاق إلى العودة.' },
  { icon: Building, titre: 'فنادق مختارة', description: 'نختار الفنادق القريبة من الحرم والمسجد النبوي.' },
]

const etapes = [
  { n: '1', titre: 'اختر عرضك ورحلتك', desc: 'تصفح العروض واختر تاريخ الانطلاق المناسب.' },
  { n: '2', titre: 'سجّل حجزك أونلاين', desc: 'املأ بيانات المسافرين وستصلك رسالة تأكيد.' },
  { n: '3', titre: 'توجه إلى الوكالة', desc: 'للدفع وتقديم الوثائق المطلوبة.' },
]

export default async function Home() {
  const offres = await getOffresPubliques()
  return (
    <>
      <Hero />
      <Reassurance />

      <section id="offres" className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="section-title">اختر عمرتك</h2>
          <p className="section-subtitle">عروض متنوعة تناسب كل الميزانيات</p>
          {offres.length === 0 ? (
            <p className="text-center text-gray-600">لا توجد عروض حالياً.</p>
          ) : (
            <div className="grid md:grid-cols-3 gap-8">
              {offres.map((o) => <OffreCard key={o.slug} offre={o} prochain={o.prochain} />)}
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="section-title">كيف تحجز؟</h2>
          <p className="section-subtitle">ثلاث خطوات بسيطة</p>
          <div className="grid md:grid-cols-3 gap-8">
            {etapes.map((e) => (
              <div key={e.n} className="bg-white p-8 rounded-lg shadow text-center">
                <div className="w-14 h-14 rounded-full bg-secondary text-gray-800 text-2xl font-bold flex items-center justify-center mx-auto mb-4">{e.n}</div>
                <h3 className="text-xl font-bold text-primary mb-2">{e.titre}</h3>
                <p className="text-gray-700">{e.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="section-title">لماذا تختار الرفيق الأمين؟</h2>
          <p className="section-subtitle">نرافقك بكل أمانة</p>
          <div className="grid md:grid-cols-3 gap-8">
            {pourquoi.map((item, idx) => (
              <div key={idx} className="bg-white p-8 rounded-lg shadow-lg text-center">
                <item.icon className="w-16 h-16 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-bold text-primary mb-2">{item.titre}</h3>
                <p className="text-gray-700">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}