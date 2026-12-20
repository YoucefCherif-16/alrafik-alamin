import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const [email, password, nom = 'Admin'] = process.argv.slice(2)
  if (!email || !password) {
    console.error('Usage : npx tsx scripts/create-admin.ts <email> <motdepasse> [nom]')
    process.exit(1)
  }
  if (password.length < 8) {
    console.error('Mot de passe trop court (8 caracteres minimum)')
    process.exit(1)
  }
  const hash = await bcrypt.hash(password, 12)
  const mail = email.trim().toLowerCase()
  await prisma.admin.upsert({
    where: { email: mail },
    update: { password: hash, nom },
    create: { email: mail, password: hash, nom },
  })
  console.log('Admin pret : ' + mail)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())