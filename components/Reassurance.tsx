import { MapPin, Users, MessageCircle, Building } from 'lucide-react'

const items = [
  { icon: MapPin, title: 'فنادق قريبة من الحرم', subtitle: 'نختار لك أفضل المواقع' },
  { icon: Users, title: 'مرافقة وإرشاد ديني', subtitle: 'مرشد يرافقك طوال الرحلة' },
  { icon: MessageCircle, title: 'تواصل مباشر', subtitle: 'عبر الهاتف والواتساب' },
  { icon: Building, title: 'الدفع في الوكالة', subtitle: 'احجز أونلاين وادفع عند زيارتنا' },
]

export function Reassurance() {
  return (
    <section className="bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {items.map((item, idx) => (
            <div key={idx} className="text-center">
              <item.icon className="w-12 h-12 text-primary mx-auto mb-3" />
              <p className="font-semibold text-gray-800">{item.title}</p>
              <p className="text-sm text-gray-600">{item.subtitle}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}