import type { Metadata } from 'next'
import { SITE, telAffiche } from '@/lib/site'

export const metadata: Metadata = { title: 'سياسة الخصوصية' }

export default function PrivacyPage() {
  const sections = [
    ['البيانات التي نجمعها', 'عند الحجز: الاسم واللقب، البريد الإلكتروني، الهاتف، تاريخ الميلاد، الجنسية، ورقم جواز السفر لكل مسافر. وعند التواصل: الاسم والهاتف والرسالة.'],
    ['سبب الجمع', 'نستعمل هذه البيانات فقط لمعالجة الحجز وتنظيم الرحلة والتواصل معك وإتمام إجراءات السفر.'],
    ['حماية البيانات', 'أرقام جوازات السفر تُخزَّن مشفّرة في قاعدة البيانات، والاطلاع عليها محصور بموظفي الوكالة المخولين.'],
    ['مشاركة البيانات', 'لا نبيع بياناتك ولا نشاركها لأغراض تجارية. قد تُنقل البيانات الضرورية فقط إلى الجهات المعنية بتنفيذ الرحلة (طيران، فنادق، جهات التأشيرة).'],
    ['مدة الاحتفاظ', 'نحتفظ بالبيانات للمدة اللازمة لتنفيذ الرحلة والالتزامات القانونية، ثم تُحذف أو تُجهَّل.'],
    ['حقوقك', 'يحق لك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها في أي وقت عبر التواصل معنا.'],
    ['ملفات الارتباط', 'لا نستعمل ملفات تتبع أو إعلانات. نستعمل فقط ملف تقني لتسجيل دخول مسؤولي الوكالة.'],
  ]
  return (
    <section className="py-12">
      <div className="max-w-4xl mx-auto px-4 bg-white p-8 md:p-12 rounded-lg shadow-lg">
        <h1 className="text-4xl font-bold text-primary mb-8">سياسة الخصوصية</h1>
        <div className="space-y-6 text-gray-700 leading-loose">
          {sections.map(([t, p]) => (
            <div key={t}>
              <h2 className="text-xl font-bold text-primary">{t}</h2>
              <p>{p}</p>
            </div>
          ))}
          <div>
            <h2 className="text-xl font-bold text-primary">للتواصل بخصوص بياناتك</h2>
            <p>الهاتف: <span dir="ltr">{telAffiche()}</span>{SITE.email ? <> - البريد: <span dir="ltr">{SITE.email}</span></> : null}</p>
          </div>
        </div>
      </div>
    </section>
  )
}