import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export const ADMIN_COOKIE = 'admin_token'

type AdminPayload = { id: string; email: string }

export function signToken(payload: AdminPayload) {
  return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '7d' })
}

export function verifyToken(token?: string | null): AdminPayload | null {
  if (!token) return null
  try {
    return jwt.verify(token, process.env.JWT_SECRET!) as AdminPayload
  } catch {
    return null
  }
}

export async function getAdmin() {
  const store = await cookies()
  return verifyToken(store.get(ADMIN_COOKIE)?.value)
}

export async function requireAdmin() {
  const a = await getAdmin()
  if (!a) redirect('/admin/login')
  return a
}