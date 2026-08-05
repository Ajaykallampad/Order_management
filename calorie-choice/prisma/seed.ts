import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const email = 'superadmin@caloriechoice.com' // Change this to your preferred admin email
  const password = 'AdminPassword123!' // Change this to your preferred secure password

  const existingAdmin = await prisma.admin.findUnique({
    where: { email },
  })

  if (existingAdmin) {
    console.log('Super Admin already exists!')
    return
  }

  const passwordHash = await bcrypt.hash(password, 10)

  const superAdmin = await prisma.admin.create({
    data: {
      role: 'SUPER_ADMIN',
      name: 'Global Admin',
      phone: '0000000000', // Update this as needed
      email,
      passwordHash,
      status: 'ACTIVE',
    },
  })

  console.log('Created Super Admin:', superAdmin.email)
  console.log('You can now log in using these credentials.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
