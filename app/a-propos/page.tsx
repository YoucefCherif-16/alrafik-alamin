import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'من نحن' }

export default function AboutPage() {
  return (
    <section className="py-16">
      <div className="max-w-3xl mx-auto px-4 space-y-6">
        <h1 className="section-title">من نحن</h1>
        <p className="text-lg leading-loose text-gray-700">
          الرفيق الأمين وكالة متخصصة في تنظيم رحلات العمرة. نؤمن بأن الرحلة إلى بيت الله الحرام تستحق تنظيماً محكماً
          يترك لك الصفاء للعبادة، لذلك نتكفل بالتفاصيل من الحجز إلى العودة.
        </p>
        <p className="text-lg leading-loose text-gray-700">
          نختار فنادق قريبة من الحرم والمسجد النبوي، ونوفر مرشداً دينياً يرافق المجموعة، ونبقى على تواصل معك قبل الرحلة وأثناءها.
        </p>
        <div className="text-center pt-4">
          <Link href="/offres" className="btn-primary">اطلع على عروضنا</Link>
        </div>
      </div>
    </section>
  )
}