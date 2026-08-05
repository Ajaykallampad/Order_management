import prisma from "@/lib/db"
import AdminForm from "./AdminForm"

export default async function NewAdminPage() {
  const branches = await prisma.branch.findMany({
    select: { id: true, name: true },
    where: { status: "ACTIVE" },
    orderBy: { name: 'asc' }
  })

  return <AdminForm branches={branches} />
}
