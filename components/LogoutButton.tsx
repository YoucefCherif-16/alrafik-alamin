'use client'
import { useRouter } from 'next/navigation'

export function LogoutButton() {
  const router = useRouter()
  return (
    <button
      onClick={async () => {
        await fetch('/api/auth/logout', { method: 'POST' })
        router.push('/admin/login')
        router.refresh()
      }}
      className="bg-white/10 hover:bg-white/20 text-white px-4 py-1.5 rounded-lg text-sm transition"
    >
      تسجيل الخروج
    </button>
  )
}