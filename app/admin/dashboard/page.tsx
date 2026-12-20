import { requireAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { decrypt } from '@/lib/crypto'
import { ReservationsTable, type Row } from '@/components/ReservationsTable'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  await requireAdmin()

  const list = await prisma.reservation.findMany({
    orderBy: { createdAt: 'desc' },
    include: { depart: true, voyageurs: true },
  })

  const rows: Row[] = list.map((r) => ({
    id: r.id,
    reference: r.reference,
    createdAt: r.createdAt.toISOString(),
    offreTitre: r.offreTitre,
    dateDepart: r.depart.dateDepart.toISOString(),
    dateRetour: r.depart.dateRetour.toISOString(),
    nombreVoyageurs: r.nombreVoyageurs,
    typeChambre: r.typeChambre,
    total: r.total,
    statut: r.statut,
    civilite: r.civilite,
    nom: r.nom,
    prenom: r.prenom,
    email: r.email,
    telephone: r.telephone,
    voyageurs: r.voyageurs.map((v) => ({
      nom: v.nom,
      prenom: v.prenom,
      dateNaissance: v.dateNaissance.toISOString(),
      nationalite: v.nationalite,
      passeport: decrypt(v.passeportEnc),
    })),
  }))

  const count = (s: string) => rows.filter((r) => r.statut === s).length

  return (
    <section className="py-10">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-primary mb-6">الحجوزات</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-lg shadow text-center"><div className="text-3xl font-bold text-primary">{rows.length}</div><div className="text-sm text-gray-600">المجموع</div></div>
          <div className="bg-white p-4 rounded-lg shadow text-center"><div className="text-3xl font-bold text-yellow-700">{count('en_attente')}</div><div className="text-sm text-gray-600">قيد الانتظار</div></div>
          <div className="bg-white p-4 rounded-lg shadow text-center"><div className="text-3xl font-bold text-green-700">{count('confirmee')}</div><div className="text-sm text-gray-600">مؤكدة</div></div>
          <div className="bg-white p-4 rounded-lg shadow text-center"><div className="text-3xl font-bold text-red-600">{count('annulee')}</div><div className="text-sm text-gray-600">ملغاة</div></div>
        </div>
        <ReservationsTable rows={rows} />
      </div>
    </section>
  )
}