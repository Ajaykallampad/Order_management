import prisma from "@/lib/db"
import { Card, CardContent } from "@/components/ui/card"
import { UtensilsCrossed } from "lucide-react"
import { AddCategoryDialog } from "./add-category-dialog"
import { CategoryCard } from "./category-card"

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { displayOrder: 'asc' },
  })

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold font-heading tracking-tight text-foreground">Categories</h2>
          <p className="text-muted-foreground mt-2 font-sans">Manage menu categories and their display order.</p>
        </div>
        <AddCategoryDialog />
      </div>

      {categories.length === 0 ? (
        <Card className="border-dashed border-2 bg-transparent shadow-none rounded-xl">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-16 w-16 bg-primary/5 rounded-full flex items-center justify-center mb-4">
              <UtensilsCrossed className="h-8 w-8 text-primary/40" />
            </div>
            <h3 className="text-xl font-heading font-semibold text-foreground mb-2">No categories found</h3>
            <p className="text-secondary max-w-sm mb-6">
              You haven&apos;t added any menu categories yet. Create your first category to get started.
            </p>
            <AddCategoryDialog />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {categories.map((category, index) => (
            <CategoryCard key={category.id} category={category} index={index} />
          ))}
        </div>
      )}
    </div>
  )
}
