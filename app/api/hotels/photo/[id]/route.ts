import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const p = await prisma.hotelPhoto.findUnique({ where: { id } })
  if (!p) return new NextResponse('Not found', { status: 404 })
  return new NextResponse(new Uint8Array(p.data), {
    headers: {
      'Content-Type': p.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}