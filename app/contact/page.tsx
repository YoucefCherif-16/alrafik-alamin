import type { Metadata } from 'next'
import { Phone, Mail, MapPin } from 'lucide-react'
import { ContactForm } from '@/components/ContactForm'
import { SocialLinks } from '@/components/SocialLinks'
import { SITE, telAffiche } from '@/lib/site'

export const metadata: Metadata = { title: 'اتصل بنا', description: 'تواصل مع وكالة الرفيق الأمين عبر الهاتف أو واتساب أو مواقع التواصل.' }

export default function ContactPage() {
  const infos = [
    { icon: Phone, titre: 'الهاتف / واتساب', value: telAffiche(), ltr: true },
    ...(SITE.email ? [{ icon: Mail, titre: 'البريد الإلكتروني', value: SITE.email, ltr: true }] : []),
    ...(SITE.adresse ? [{ icon: MapPin, titre: 'العنوان', value: SITE.adresse, ltr: false }] : []),
  ] as { icon: typeof Phone; titre: string; value: string; ltr: boolean }[]

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="section-title">اتصل بنا</h1>
        <p className="section-subtitle">يسعدنا الرد على جميع استفساراتكم</p>
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-2xl font-bold text-primary mb-6">معلومات التواصل</h2>
            <div className="space-y-4 mb-8">
              {infos.map((item, idx) => (
                <div key={idx} className="flex items-start gap-4 bg-white p-4 rounded-lg shadow-sm">
                  <item.icon className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <strong className="text-gray-800">{item.titre}</strong>
                    <p className="text-gray-600" dir={item.ltr ? 'ltr' : undefined}>{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
            <h3 className="text-xl font-bold text-primary mb-3">تابعنا على</h3>
            <SocialLinks withLabels />
          </div>
          <div className="bg-white p-8 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-primary mb-6">أرسل لنا رسالة</h2>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  )
}