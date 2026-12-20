import Link from 'next/link'
import { getAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { emailConfigured } from '@/lib/email'
import { LogoutButton } from '@/components/LogoutButton'

export const metadata = { title: 'لوحة التحكم', robots: { index: false, follow: false } }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin()
  const nonLus = admin ? await prisma.message.count({ where: { lu: false } }) : 0
  return (
    <>
      {admin && (
        <div className="bg-gray-900 text-white">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-6">
            <Link href="/admin/dashboard" className="hover:text-secondary">الحجوزات</Link>
            <Link href="/admin/offres" className="hover:text-secondary">العروض والرحلات</Link>
            <Link href="/admin/hotels" className="hover:text-secondary">الفنادق</Link>
            <Link href="/admin/messages" className="hover:text-secondary">
              الرسائل{nonLus > 0 && <span className="ms-1 bg-red-600 text-xs px-2 py-0.5 rounded-full">{nonLus}</span>}
            </Link>
            <Link href="/admin/compte" className="hover:text-secondary">حسابي</Link>
            <span className="ms-auto text-sm text-gray-300" dir="ltr">{admin.email}</span>
            <LogoutButton />
          </div>
        </div>
      )}
      {admin && !emailConfigured() && (
        <div className="bg-yellow-100 text-yellow-900 text-sm">
          <div className="max-w-7xl mx-auto px-4 py-2">
            ⚠️ البريد الإلكتروني غير مُفعّل: لن تصل رسائل للزبائن ولا إشعارات لك. أضف SMTP_USER وSMTP_PASS في ملف .env ثم أعد تشغيل الموقع.
          </div>
        </div>
      )}
      {children}
    </>
  )
}