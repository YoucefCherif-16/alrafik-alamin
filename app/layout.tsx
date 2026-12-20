import type { Metadata } from 'next'
import './globals.css'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { WhatsAppButton } from '@/components/WhatsAppButton'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'الرفيق الأمين - رفيقك الأمين في رحلة العمرة', template: '%s | الرفيق الأمين' },
  description: 'وكالة متخصصة في تنظيم رحلات العمرة. اختر عرضك، سجّل حجزك أونلاين، ثم توجه إلى الوكالة للدفع وتقديم الوثائق.',
  openGraph: { type: 'website', locale: 'ar', siteName: 'الرفيق الأمين' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow">{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  )
}