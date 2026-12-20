'use server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getAdmin } from '@/lib/auth'

async function guard() {
  const a = await getAdmin()
  if (!a) throw new Error('غير مصرح')
  return a
}

const str = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim()

function hotelData(fd: FormData) {
  const nom = str(fd, 'nom')
  if (!nom) throw new Error('اسم الفندق مطلوب')
  const etoiles = Math.min(5, Math.max(0, Math.round(Number(fd.get('etoiles') || 0) || 0)))
  return {
    nom,
    ville: str(fd, 'ville') || 'مكة المكرمة',
    etoiles,
    distance: str(fd, 'distance'),
    description: str(fd, 'description'),
    mapsQuery: str(fd, 'mapsQuery'),
    ordre: Number(fd.get('ordre') || 0) || 0,
    actif: fd.get('actif') === 'on',
  }
}

const offreIds = (fd: FormData) => fd.getAll('offreIds').map(String)

function refresh() {
  revalidatePath('/admin/hotels')
  revalidatePath('/hotels')
  revalidatePath('/offres')
}

export async function createHotel(fd: FormData) {
  await guard()
  await prisma.hotel.create({
    data: { ...hotelData(fd), offres: { connect: offreIds(fd).map((id) => ({ id })) } },
  })
  refresh()
}

export async function updateHotel(fd: FormData) {
  await guard()
  await prisma.hotel.update({
    where: { id: str(fd, 'id') },
    data: { ...hotelData(fd), offres: { set: offreIds(fd).map((id) => ({ id })) } },
  })
  refresh()
}

export async function deleteHotel(fd: FormData) {
  await guard()
  await prisma.hotel.delete({ where: { id: str(fd, 'id') } })
  refresh()
}

export async function deleteHotelPhoto(fd: FormData) {
  await guard()
  await prisma.hotelPhoto.delete({ where: { id: str(fd, 'id') } })
  refresh()
}