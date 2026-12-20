'use server'
import { revalidatePath } from 'next/cache'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { getAdmin } from '@/lib/auth'
import { parseInclus, parseLines, parseProgramme } from '@/lib/parse'

async function guard() {
  const a = await getAdmin()
  if (!a) throw new Error('غير مصرح')
  return a
}

const str = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim()

function offreData(fd: FormData) {
  const prix = Number(fd.get('prix'))
  if (!str(fd, 'titreAr') || !Number.isFinite(prix) || prix < 0) throw new Error('بيانات العرض غير صالحة')
  return {
    titreAr: str(fd, 'titreAr'),
    badge: str(fd, 'badge'),
    badgeType: ['economique', 'best-seller', 'vip'].includes(str(fd, 'badgeType')) ? str(fd, 'badgeType') : 'economique',
    duree: str(fd, 'duree'),
    hotels: str(fd, 'hotels'),
    depart: str(fd, 'depart'),
    prix: Math.round(prix),
    ordre: Number(fd.get('ordre') || 0) || 0,
    actif: fd.get('actif') === 'on',
    inclus: parseInclus(str(fd, 'inclus')) as unknown as Prisma.InputJsonValue,
    nonInclus: parseLines(str(fd, 'nonInclus')) as unknown as Prisma.InputJsonValue,
    programme: parseProgramme(str(fd, 'programme')) as unknown as Prisma.InputJsonValue,
  }
}

function refresh() {
  revalidatePath('/admin/offres')
  revalidatePath('/offres')
  revalidatePath('/')
}

export async function createOffre(fd: FormData) {
  await guard()
  const slug = str(fd, 'slug').toLowerCase()
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('المعرّف (slug) يجب أن يكون بأحرف لاتينية صغيرة وأرقام وشرطات فقط')
  await prisma.offre.create({ data: { slug, ...offreData(fd) } })
  refresh()
}

export async function updateOffre(fd: FormData) {
  await guard()
  await prisma.offre.update({ where: { id: str(fd, 'id') }, data: offreData(fd) })
  refresh()
}

function departData(fd: FormData) {
  const dateDepart = new Date(str(fd, 'dateDepart'))
  const dateRetour = new Date(str(fd, 'dateRetour'))
  const placesTotal = Number(fd.get('placesTotal'))
  if (isNaN(dateDepart.getTime()) || isNaN(dateRetour.getTime()) || dateRetour < dateDepart) throw new Error('التواريخ غير صالحة')
  if (!Number.isInteger(placesTotal) || placesTotal < 0) throw new Error('عدد الأماكن غير صالح')

  const prixRaw = str(fd, 'prix')
  const prix = prixRaw === '' ? null : Math.round(Number(prixRaw))
  if (prix !== null && (!Number.isFinite(prix) || prix < 0)) throw new Error('السعر غير صالح')

  return { dateDepart, dateRetour, placesTotal, prix, villeDepart: str(fd, 'villeDepart'), note: str(fd, 'note') }
}

export async function createDepart(fd: FormData) {
  await guard()
  await prisma.depart.create({ data: { offreId: str(fd, 'offreId'), ...departData(fd) } })
  refresh()
}

export async function updateDepart(fd: FormData) {
  await guard()
  const id = str(fd, 'id')
  const base = departData(fd)
  let placesTotal = base.placesTotal

  // إن عدّلت خانة «المتبقي» فنحسب الإجمالي = المحجوز + المتبقي
  const restRaw = str(fd, 'restantes')
  if (restRaw !== '' && restRaw !== str(fd, 'restantesInit')) {
    const r = Number(restRaw)
    if (!Number.isInteger(r) || r < 0) throw new Error('عدد الأماكن المتبقية غير صالح')
    const agg = await prisma.reservation.aggregate({
      _sum: { nombreVoyageurs: true },
      where: { departId: id, statut: { not: 'annulee' } },
    })
    placesTotal = (agg._sum.nombreVoyageurs ?? 0) + r
  }

  const offreId = str(fd, 'offreId')
  await prisma.depart.update({
    where: { id },
    data: { ...base, placesTotal, actif: fd.get('actif') === 'on', ...(offreId ? { offreId } : {}) },
  })
  refresh()
}

export async function deleteDepart(fd: FormData) {
  await guard()
  const id = str(fd, 'id')
  const n = await prisma.reservation.count({ where: { departId: id } })
  if (n > 0) await prisma.depart.update({ where: { id }, data: { actif: false } }) // له حجوزات: نخفيه فقط
  else await prisma.depart.delete({ where: { id } })
  refresh()
}

export async function markMessageRead(fd: FormData) {
  await guard()
  await prisma.message.update({ where: { id: str(fd, 'id') }, data: { lu: true } })
  revalidatePath('/admin/messages')
}

export async function deleteMessage(fd: FormData) {
  await guard()
  await prisma.message.delete({ where: { id: str(fd, 'id') } })
  revalidatePath('/admin/messages')
}