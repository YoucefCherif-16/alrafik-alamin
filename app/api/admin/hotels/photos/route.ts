import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdmin } from '@/lib/auth'

const MAX_PHOTOS = 12
const MAX_SIZE = 3 * 1024 * 1024

export async function POST(req: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })
  try {
    const fd = await req.formData()
    const hotelId = String(fd.get('hotelId') ?? '')
    const hotel = await prisma.hotel.findUnique({ where: { id: hotelId }, select: { id: true } })
    if (!hotel) return NextResponse.json({ error: 'الفندق غير موجود' }, { status: 404 })

    const existing = await prisma.hotelPhoto.count({ where: { hotelId } })
    const files = fd.getAll('photos').filter((f): f is File => f instanceof File)
    let count = 0
    for (const f of files) {
      if (existing + count >= MAX_PHOTOS) break
      if (!f.type.startsWith('image/') || f.size === 0 || f.size > MAX_SIZE) continue
      await prisma.hotelPhoto.create({
        data: { hotelId, contentType: f.type, data: new Uint8Array(await f.arrayBuffer()) },
      })
      count++
    }
    if (count === 0) {
      return NextResponse.json({ error: 'لم تُقبل أي صورة (الحد الأقصى 12 صورة لكل فندق، و3MB للصورة)' }, { status: 400 })
    }
    return NextResponse.json({ count })
  } catch (err) {
    console.error('upload error:', err)
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 })
  }
}