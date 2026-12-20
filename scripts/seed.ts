import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const base = [
  { icone: '✈️', titre: 'الطيران', description: 'تذكرة طيران ذهاب وإياب' },
  { icone: '🚐', titre: 'النقل', description: 'حافلة مكيفة لجميع التنقلات' },
  { icone: '📜', titre: 'التأشيرة', description: 'إجراءات تأشيرة العمرة' },
  { icone: '👳', titre: 'المرشد', description: 'مرشد ديني يرافق المجموعة' },
]

const offres = [
  {
    slug: 'omra-economique',
    titreAr: 'العمرة الاقتصادية',
    badge: 'اقتصادية',
    badgeType: 'economique',
    duree: '10 أيام',
    hotels: 'فنادق 3 نجوم بالقرب من الحرم',
    depart: 'باريس',
    prix: 1290,
    ordre: 1,
    inclus: [
      base[0],
      { icone: '🏨', titre: 'فندق المدينة المنورة', description: 'فندق 3 نجوم بالقرب من المسجد النبوي' },
      { icone: '🏨', titre: 'فندق مكة المكرمة', description: 'فندق 3 نجوم بالقرب من الحرم' },
      ...base.slice(1),
    ],
    nonInclus: ['الوجبات غير المذكورة', 'التأمين الإضافي', 'المصاريف الشخصية'],
    programme: [
      { jour: 'اليوم 1', description: 'الانطلاق والوصول ثم التوجه إلى مكة المكرمة' },
      { jour: 'الأيام 2-8', description: 'أداء العمرة (الطواف والسعي) والصلاة في الحرم وزيارة المعالم' },
      { jour: 'الأيام 9-10', description: 'العودة' },
    ],
  },
  {
    slug: 'omra-confort',
    titreAr: 'العمرة المريحة',
    badge: '⭐ الأكثر طلباً',
    badgeType: 'best-seller',
    duree: '14 يوماً',
    hotels: 'فنادق 4 نجوم بالقرب من الحرم',
    depart: 'باريس',
    prix: 1890,
    ordre: 2,
    inclus: [
      base[0],
      { icone: '🏨', titre: 'فندق المدينة المنورة', description: 'فندق 4 نجوم بالقرب من المسجد النبوي' },
      { icone: '🏨', titre: 'فندق مكة المكرمة', description: 'فندق 4 نجوم بالقرب من الحرم' },
      ...base.slice(1),
    ],
    nonInclus: ['الوجبات غير المذكورة', 'التأمين الإضافي', 'المصاريف الشخصية'],
    programme: [
      { jour: 'اليوم 1', description: 'الانطلاق والوصول إلى المدينة المنورة' },
      { jour: 'الأيام 2-4', description: 'الصلاة في المسجد النبوي وزيارة معالم المدينة' },
      { jour: 'اليوم 5', description: 'التوجه إلى مكة المكرمة والإحرام' },
      { jour: 'الأيام 6-12', description: 'أداء العمرة والصلاة في الحرم وزيارة المعالم' },
      { jour: 'الأيام 13-14', description: 'العودة' },
    ],
  },
  {
    slug: 'omra-vip-ramadan',
    titreAr: 'عمرة رمضان VIP',
    badge: 'VIP',
    badgeType: 'vip',
    duree: '21 يوماً',
    hotels: 'فنادق 5 نجوم قريبة جداً من الحرم',
    depart: 'باريس',
    prix: 3500,
    ordre: 3,
    inclus: [
      { icone: '✈️', titre: 'الطيران', description: 'تذكرة ذهاب وإياب بدرجة رجال الأعمال' },
      { icone: '🏨', titre: 'فندق المدينة المنورة', description: 'فندق 5 نجوم مطل على المسجد النبوي' },
      { icone: '🏨', titre: 'فندق مكة المكرمة', description: 'فندق 5 نجوم قريب جداً من الحرم' },
      { icone: '🚐', titre: 'النقل', description: 'سيارة خاصة VIP لجميع التنقلات' },
      { icone: '📜', titre: 'التأشيرة', description: 'تأشيرة العمرة مع استقبال خاص في المطار' },
      { icone: '👳', titre: 'المرشد', description: 'مرشد ديني خاص' },
      { icone: '🍽️', titre: 'الإقامة الكاملة', description: 'جميع الوجبات مشمولة' },
    ],
    nonInclus: ['المصاريف الشخصية', 'الإكراميات', 'المشتريات الشخصية'],
    programme: [
      { jour: 'اليوم 1', description: 'الانطلاق والوصول إلى المدينة المنورة مع استقبال خاص' },
      { jour: 'الأيام 2-7', description: 'الصلاة في المسجد النبوي وزيارات خاصة' },
      { jour: 'اليوم 8', description: 'التوجه إلى مكة المكرمة والإحرام' },
      { jour: 'الأيام 9-20', description: 'أداء العمرة والصلاة في الحرم وزيارة الطائف' },
      { jour: 'اليوم 21', description: 'العودة' },
    ],
  },
]

async function main() {
  for (const o of offres) {
    await prisma.offre.upsert({ where: { slug: o.slug }, update: {}, create: o })
  }
  console.log('✅ العروض الافتراضية جاهزة (عدّلها من لوحة التحكم)')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())