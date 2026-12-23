import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const email = 'elrafikelamine897@gmail.com'

async function main() {
  const password = process.env.ADMIN_RESET_PASSWORD ?? ''
  if (password.length < 12) {
    throw new Error('Le nouveau mot de passe admin doit contenir au moins 12 caractères.')
  }

  const hash = await bcrypt.hash(password, 12)
  const byEmail = await prisma.admin.findUnique({ where: { email } })

  if (byEmail) {
    await prisma.admin.update({ where: { id: byEmail.id }, data: { password: hash } })
  } else {
    const admins = await prisma.admin.findMany({ select: { id: true } })
    if (admins.length > 1) {
      throw new Error('Plusieurs comptes admin existent. Aucun compte n’a été modifié.')
    }
    if (admins.length === 1) {
      await prisma.admin.update({
        where: { id: admins[0].id },
        data: { email, password: hash },
      })
    } else {
      await prisma.admin.create({ data: { email, password: hash, nom: 'Admin' } })
    }
  }

  console.log(`Compte admin mis à jour : ${email}`)
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Échec de la mise à jour admin.')
    process.exitCode = 1
  })
  .finally(async () => prisma.$disconnect())
