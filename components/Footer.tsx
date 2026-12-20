import Link from 'next/link'
import { Phone, Mail, MapPin } from 'lucide-react'
import { SITE, telAffiche } from '@/lib/site'
import { SocialLinks } from '@/components/SocialLinks'

export function Footer() {
  return (
    <footer className="bg-primary text-white py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="bg-white rounded-lg p-2 inline-block mb-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.jpg" alt={SITE.nomLatin} className="h-20 w-auto" />
            </div>
            <h3 className="text-2xl font-extrabold text-secondary mb-1">{SITE.nom}</h3>
            <p className="text-gray-300 mb-4">رفيقك الأمين في رحلة العمرة</p>
            <SocialLinks />
          </div>
          <div>
            <h4 className="text-secondary font-semibold mb-3">تواصل معنا</h4>
            <div className="space-y-2 text-gray-300">
              <p className="flex items-center gap-2"><Phone size={16} /> <span dir="ltr">{telAffiche()}</span></p>
              {SITE.email && <p className="flex items-center gap-2"><Mail size={16} /> <span dir="ltr">{SITE.email}</span></p>}
              {SITE.adresse && <p className="flex items-center gap-2"><MapPin size={16} /> {SITE.adresse}</p>}
              {SITE.licence && <p className="text-xs">{SITE.licence}</p>}
            </div>
          </div>
          <div>
            <h4 className="text-secondary font-semibold mb-3">روابط مهمة</h4>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li><Link href="/hotels" className="hover:text-white">فنادقنا</Link></li>
              <li><Link href="/cgv" className="hover:text-white">الشروط العامة للبيع</Link></li>
              <li><Link href="/confidentialite" className="hover:text-white">سياسة الخصوصية</Link></li>
              <li><Link href="/mentions-legales" className="hover:text-white">الإشعار القانوني</Link></li>
              <li><Link href="/faq" className="hover:text-white">الأسئلة الشائعة</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/20 pt-6 text-center text-gray-300">
          <p>© {new Date().getFullYear()} {SITE.nom} - جميع الحقوق محفوظة</p>
        </div>
      </div>
    </footer>
  )
}