import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { withBranchScope } from "@/lib/db-helpers"
import QueueClient from "./queue-client"
import { Order, OrderItem, BranchProduct, Product } from "@prisma/client"

export const dynamic = "force-dynamic"

export type PopulatedOrder = Order & {
  items: (OrderItem & {
    branchProduct: BranchProduct & {
      product: Product
    }
  })[]
}

export default async function AdminQueuePage() {
  const session = await getServerSession(authOptions)
  const branchId = session?.user?.branchId

  if (!branchId) {
    return <div>Unauthorized</div>
  }

  const initialOrders = await withBranchScope(session, async (prisma) => {
    return prisma.order.findMany({
      where: {
        status: { in: ["PENDING", "PREPARING", "READY"] }
      },
      orderBy: { createdAt: 'asc' },
      include: {
        items: {
          include: {
            branchProduct: {
              include: {
                product: true
              }
            }
          }
        }
      }
    })
  }) as PopulatedOrder[]

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Live Order Queue</h2>
          <p className="text-slate-500 mt-2">Manage incoming orders for your branch in real-time.</p>
        </div>
      </div>
      
      <div className="flex-1 min-h-0">
        <QueueClient initialOrders={initialOrders} branchId={branchId} />
      </div>
    </div>
  )
}
