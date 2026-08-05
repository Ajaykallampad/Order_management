import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/db"
import { Card, CardContent } from "@/components/ui/card"
import { Calendar } from "lucide-react"

export default async function AdminMenuPage() {
  const session = await getServerSession(authOptions)
  const branchId = session?.user?.branchId

  if (!branchId) {
    return <div>Error: No branch assigned to this admin.</div>
  }

  // Find products that have been linked to this branch
  const branchProducts = await prisma.branchProduct.findMany({
    where: { branchId },
    include: { product: true }
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Daily Menu</h2>
        <p className="text-slate-500 mt-2">Manage what is available at your branch today.</p>
      </div>

      {branchProducts.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Calendar className="h-12 w-12 text-slate-300 mb-4" />
            <h3 className="text-lg font-medium text-slate-900">No products available</h3>
            <p className="text-sm text-slate-500 max-w-sm text-center mt-1">
              Your branch does not have any products linked from the Global Catalog yet. 
              The Super Admin must link products to your branch before you can manage the daily menu.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-6">
            <p>Menu management coming soon...</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
