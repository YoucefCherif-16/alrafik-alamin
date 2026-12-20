'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Home, Tag, Building2, Info, HelpCircle, Mail, Phone, MessageCircle, X } from 'lucide-react'
import { SITE, telAffiche, waLink } from '@/lib/site'
import { SocialLinks } from '@/components/SocialLinks'

const links = [
  { href: '/', label: 'الرئيسية', icon: Home },
  { href: '/offres', label: 'عروضنا', icon: Tag },
  { href: '/hotels', label: 'فنادقنا', icon: Building2 },
  { href: '/a-propos', label: 'من نحن', icon: Info },
  { href: '/faq', label: 'الأسئلة الشائعة', icon: HelpCircle },
  { href: '/contact', label: 'اتصل بنا', icon: Mail },
]

export function Navbar() {
  const [open, setOpen] = useState(false)

  // إغلاق بزر Esc ومنع تمرير الصفحة خلف القائمة
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <>
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link href="/" className="flex items-center gap-3 leading-tight">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.jpg" alt={SITE.nomLatin} className="h-14 w-auto" />
              <span className="flex flex-col">
                <span className="text-xl md:text-2xl font-extrabold text-primary">{SITE.nom}</span>
                <span className="text-xs text-secondary">{SITE.nomLatin}</span>
              </span>
            </Link>

            <div className="flex items-center gap-6">
              <ul className="hidden lg:flex items-center gap-6">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-gray-700 hover:text-primary font-semibold transition">{l.label}</Link>
                  </li>
                ))}
              </ul>
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="hidden sm:flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 hover:-translate-y-0.5 active:scale-95 transition">
                <MessageCircle size={18} /> واتساب
              </a>
              <button
                onClick={() => setOpen(!open)}
                aria-label="القائمة"
                aria-expanded={open}
                className="relative w-11 h-11 rounded-lg hover:bg-gray-100 active:scale-90 transition flex items-center justify-center"
              >
                <span className={`absolute h-0.5 w-6 bg-primary rounded transition-all duration-300 ${open ? 'rotate-45' : '-translate-y-2'}`} />
                <span className={`absolute h-0.5 w-6 bg-primary rounded transition-all duration-300 ${open ? 'opacity-0' : ''}`} />
                <span className={`absolute h-0.5 w-6 bg-primary rounded transition-all duration-300 ${open ? '-rotate-45' : 'translate-y-2'}`} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* خلفية معتمة */}
      <div
        onClick={close}
        aria-hidden="true"
        className={`fixed inset-0 z-[60] bg-black/50 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />

      {/* القائمة الجانبية (يسار) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="القائمة"
        {...(!open ? { inert: true } : {})}
        className={`fixed top-0 left-0 z-[70] h-full w-80 max-w-[85vw] bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out ${open ? 'translate-x-0 drawer-open' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between p-5 border-b">
          <span className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.jpg" alt={SITE.nomLatin} className="h-12 w-auto" />
            <span className="font-extrabold text-primary text-lg">{SITE.nom}</span>
          </span>
          <button onClick={close} aria-label="إغلاق" className="w-10 h-10 rounded-lg hover:bg-gray-100 active:scale-90 hover:rotate-90 transition flex items-center justify-center">
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {links.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={close}
              style={{ '--i': i } as React.CSSProperties}
              className="drawer-item flex items-center gap-3 px-4 py-3 rounded-lg font-semibold text-gray-700 hover:bg-primary/10 hover:text-primary hover:-translate-x-1 transition"
            >
              <l.icon size={20} /> {l.label}
            </Link>
          ))}
          <Link
            href="/offres"
            onClick={close}
            style={{ '--i': links.length } as React.CSSProperties}
            className="drawer-item btn-primary w-full text-center mt-4"
          >
            احجز رحلتك الآن
          </Link>
        </nav>

        <div className="p-5 border-t space-y-3">
          <p className="flex items-center gap-2 text-gray-700"><Phone size={16} /> <span dir="ltr">{telAffiche()}</span></p>
          <SocialLinks />
        </div>
      </aside>
    </>
  )
}