import prisma from "@/lib/db"
import { notFound } from "next/navigation"
import EditAdminForm from "./EditAdminForm"

export default async function EditAdminPage({ params }: { params: { id: string } }) {
  const [admin, branches] = await Promise.all([
    prisma.admin.findUnique({
      where: { id: params.id }
    }),
    prisma.branch.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' }
    })
  ])

  if (!admin) {
    notFound()
  }

  return <EditAdminForm admin={admin} branches={branches} />
}
