import { prisma } from '@/lib/prisma'
import { activeRes, aujourdhui, restantes } from '@/lib/places'

const departsArgs = () => ({
  where: { actif: true, dateDepart: { gte: aujourdhui() } },
  orderBy: { dateDepart: 'asc' as const },
  include: { reservations: activeRes },
})

type D = {
  id: string
  dateDepart: Date
  dateRetour: Date
  placesTotal: number
  prix: number | null
  villeDepart: string
  note: string
  reservations: { nombreVoyageurs: number }[]
}

function mapDeparts(departs: D[]) {
  return departs.map((d) => ({
    id: d.id,
    dateDepart: d.dateDepart,
    dateRetour: d.dateRetour,
    restantes: restantes(d),
    prix: d.prix,
    villeDepart: d.villeDepart,
    note: d.note,
  }))
}

// "ابتداءً من": أقل سعر بين الرحلات المتاحة (سعر الرحلة إن وُجد وإلا سعر العرض)
function prixAffiche(base: number, departs: { restantes: number; prix: number | null }[]) {
  const dispo = departs.filter((d) => d.restantes > 0)
  if (dispo.length === 0) return base
  return Math.min(...dispo.map((d) => d.prix ?? base))
}

export async function getOffresPubliques() {
  const offres = await prisma.offre.findMany({
    where: { actif: true },
    orderBy: [{ ordre: 'asc' }, { createdAt: 'asc' }],
    include: { departs: departsArgs() },
  })
  return offres.map((o) => {
    const departs = mapDeparts(o.departs)
    return {
      ...o,
      prix: prixAffiche(o.prix, departs),
      departs,
      prochain: departs.find((d) => d.restantes > 0) ?? null,
    }
  })
}

export async function getOffrePublique(slug: string) {
  const o = await prisma.offre.findUnique({
    where: { slug },
    include: {
      departs: departsArgs(),
      hotelsLies: {
        where: { actif: true },
        orderBy: [{ ordre: 'asc' }, { createdAt: 'asc' }],
        include: { photos: { select: { id: true }, orderBy: { createdAt: 'asc' } } },
      },
    },
  })
  if (!o || !o.actif) return null
  const departs = mapDeparts(o.departs)
  return { ...o, prix: prixAffiche(o.prix, departs), departs }
}