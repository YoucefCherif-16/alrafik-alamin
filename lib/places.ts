export type DepartLike = { placesTotal: number; reservations: { nombreVoyageurs: number }[] }

// الحجوزات الملغاة لا تُحتسب، فتعود أماكنها تلقائياً
export const activeRes = {
  where: { statut: { not: 'annulee' } },
  select: { nombreVoyageurs: true },
} as const

export function pris(d: DepartLike) {
  return d.reservations.reduce((s, r) => s + r.nombreVoyageurs, 0)
}

export function restantes(d: DepartLike) {
  return Math.max(0, d.placesTotal - pris(d))
}

export function dispo(n: number) {
  if (n <= 0) return { text: 'مكتمل', cls: 'bg-red-100 text-red-700' }
  if (n <= 5) return { text: `بقيت ${n} أماكن فقط`, cls: 'bg-yellow-100 text-yellow-800' }
  return { text: 'أماكن متوفرة', cls: 'bg-green-100 text-green-800' }
}

export function aujourdhui() {
  const d = new Date()
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
}