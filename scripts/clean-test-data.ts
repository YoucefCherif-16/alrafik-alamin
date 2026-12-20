import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// يحذف حجوزات ورسائل التجربة فقط (العروض والرحلات والفنادق والأدمن تبقى)
async function main() {
  const r = await prisma.reservation.count()
  const m = await prisma.message.count()
  if (!process.argv.includes('--yes')) {
    console.log(`Cela supprimera ${r} réservation(s) et ${m} message(s).`)
    console.log('Relance avec --yes pour confirmer : npm run clean:test -- --yes')
    return
  }
  await prisma.reservation.deleteMany()
  await prisma.message.deleteMany()
  console.log(`Supprimé : ${r} réservation(s), ${m} message(s).`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())