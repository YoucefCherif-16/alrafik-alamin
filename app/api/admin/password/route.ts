import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { getAdmin } from '@/lib/auth'

export async function POST(req: Request) {
  const me = await getAdmin()
  if (!me) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { current, next } = await req.json()
  if (typeof next !== 'string' || next.length < 8) {
    return NextResponse.json({ error: 'كلمة المرور الجديدة قصيرة (8 أحرف على الأقل)' }, { status: 400 })
  }
  const admin = await prisma.admin.findUnique({ where: { id: me.id } })
  if (!admin || !(await bcrypt.compare(String(current ?? ''), admin.password))) {
    return NextResponse.json({ error: 'كلمة المرور الحالية غير صحيحة' }, { status: 400 })
  }
  await prisma.admin.update({ where: { id: admin.id }, data: { password: await bcrypt.hash(next, 12) } })
  return NextResponse.json({ ok: true })
}