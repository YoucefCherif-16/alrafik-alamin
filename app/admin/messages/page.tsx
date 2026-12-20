import { MessageCircle } from 'lucide-react'
import { requireAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { fmtDate } from '@/lib/format'
import { waPhone } from '@/lib/phone'
import { ConfirmButton } from '@/components/ConfirmButton'
import { ReplyForm } from '@/components/ReplyForm'
import { markMessageRead, deleteMessage } from '../actions'

export const dynamic = 'force-dynamic'

export default async function MessagesPage() {
  await requireAdmin()
  const messages = await prisma.message.findMany({ orderBy: { createdAt: 'desc' } })
  return (
    <section className="py-10">
      <div className="max-w-4xl mx-auto px-4 space-y-4">
        <h1 className="text-3xl font-bold text-primary">رسائل التواصل</h1>
        {messages.length === 0 && <p className="text-gray-600">لا توجد رسائل.</p>}
        {messages.map((m) => (
          <div key={m.id} className={`bg-white rounded-lg shadow p-4 space-y-3 ${m.lu ? '' : 'border-s-4 border-secondary'}`}>
            <div className="flex flex-wrap justify-between gap-2">
              <strong>{m.nom}</strong>
              <span className="text-sm text-gray-500">{fmtDate(m.createdAt)}</span>
            </div>
            <p className="text-sm text-gray-600" dir="ltr">{m.telephone}{m.email ? ` - ${m.email}` : ''}</p>
            <p className="whitespace-pre-wrap">{m.contenu}</p>

            {m.reponse && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-sm font-semibold text-green-800">
                  ✅ تم الرد{m.repondueAt ? ` بتاريخ ${fmtDate(m.repondueAt)}` : ''}
                </p>
                <p className="whitespace-pre-wrap text-gray-800 mt-1">{m.reponse}</p>
              </div>
            )}

            {m.email ? (
              <ReplyForm id={m.id} />
            ) : (
              <p className="text-sm text-gray-600">لا يوجد بريد لهذا المرسل.</p>
            )}

            <div className="flex flex-wrap gap-2">
              <a
                href={`https://wa.me/${waPhone(m.telephone)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
              >
                <MessageCircle size={16} /> رد عبر واتساب
              </a>
              {!m.lu && (
                <form action={markMessageRead}>
                  <input type="hidden" name="id" value={m.id} />
                  <button type="submit" className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300">تعيين كمقروءة</button>
                </form>
              )}
              <form action={deleteMessage}>
                <input type="hidden" name="id" value={m.id} />
                <ConfirmButton message="حذف هذه الرسالة؟" className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700">حذف</ConfirmButton>
              </form>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}