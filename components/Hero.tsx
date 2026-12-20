import Link from 'next/link'
import { SITE } from '@/lib/site'

export function Hero() {
  return (
    <section className="relative bg-gradient-to-br from-primary via-primary to-primary-light text-white overflow-hidden">
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #D4AF37 0, transparent 40%), radial-gradient(circle at 80% 80%, #ffffff 0, transparent 35%)' }} />
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-24 md:py-32 text-center">
        <h1 className="animate-fade-up text-5xl md:text-6xl font-extrabold text-secondary mb-4">{SITE.nom}</h1>
        <h2 className="animate-fade-up text-2xl md:text-4xl font-bold mb-4" style={{ animationDelay: '.15s' }}>رفيقك الأمين في رحلة العمرة</h2>
        <p className="animate-fade-up text-lg md:text-xl mb-8 text-gray-100" style={{ animationDelay: '.3s' }}>ننظم رحلتك بكل طمأنينة وروحانية واحترافية</p>
        <div className="animate-fade-up flex flex-col sm:flex-row gap-4 justify-center" style={{ animationDelay: '.45s' }}>
          <Link href="/offres" className="btn-primary">اكتشف عروضنا</Link>
          <Link href="/contact" className="btn-secondary">تواصل معنا</Link>
        </div>
      </div>
    </section>
  )
}