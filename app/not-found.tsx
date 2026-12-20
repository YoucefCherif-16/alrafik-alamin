import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="py-24">
      <div className="max-w-xl mx-auto px-4 text-center">
        <h1 className="text-7xl font-extrabold text-secondary mb-4">404</h1>
        <h2 className="text-2xl font-bold text-primary mb-4">الصفحة غير موجودة</h2>
        <p className="text-gray-700 mb-8">ربما تم نقل الصفحة أو أن الرابط غير صحيح.</p>
        <Link href="/" className="btn-primary">العودة إلى الرئيسية</Link>
      </div>
    </section>
  )
}