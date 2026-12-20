import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const hotels = [
  { nom: 'فندق أبراج الجنادرية', ville: 'مكة المكرمة', ordre: 1 },
  { nom: 'فندق شذى الوسام', ville: 'مكة المكرمة', ordre: 2 },
  { nom: 'فندق العنوان أجياد', ville: 'مكة المكرمة', ordre: 3 },
]

async function main() {
  for (const h of hotels) {
    const exists = await prisma.hotel.findFirst({ where: { nom: h.nom } })
    if (!exists) await prisma.hotel.create({ data: h })
  }
  // الانطلاق من الجزائر بدل باريس (الافتراضي القديم)
  const r = await prisma.offre.updateMany({ where: { depart: 'باريس' }, data: { depart: 'الجزائر العاصمة' } })
  console.log(`✅ الفنادق جاهزة. عروض تم تحديث مدينة انطلاقها: ${r.count}`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())