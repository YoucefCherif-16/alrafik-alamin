import { requireAdmin } from '@/lib/auth'
import { PasswordForm } from '@/components/PasswordForm'

export default async function ComptePage() {
  await requireAdmin()
  return (
    <section className="py-10">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        <h1 className="text-3xl font-bold text-primary">حسابي</h1>
        <h2 className="text-xl font-bold">تغيير كلمة المرور</h2>
        <PasswordForm />
      </div>
    </section>
  )
}