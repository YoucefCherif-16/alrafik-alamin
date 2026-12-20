import { mkdirSync, writeFileSync } from 'fs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// نسخة احتياطية JSON (أرقام الجوازات تبقى مشفّرة، والصور غير مشمولة)
async function main() {
  const data = {
    date: new Date().toISOString(),
    offres: await prisma.offre.findMany({ include: { departs: true } }),
    hotels: await prisma.hotel.findMany({ include: { offres: { select: { id: true } } } }),
    reservations: await prisma.reservation.findMany({ include: { voyageurs: true } }),
    messages: await prisma.message.findMany(),
  }
  mkdirSync('backups', { recursive: true })
  const file = `backups/backup-${new Date().toISOString().slice(0, 10)}.json`
  writeFileSync(file, JSON.stringify(data, null, 2))
  console.log('Sauvegarde créée :', file)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())