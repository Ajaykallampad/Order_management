import prisma from "@/lib/db"
import { Card, CardContent } from "@/components/ui/card"
import { FileText, Leaf, Drumstick, AlertCircle } from "lucide-react"
import { AddProductDialog } from "./add-product-dialog"
import { EditProductDialog } from "./edit-product-dialog"
import { ProductFilters } from "./product-filters"

export const revalidate = 0

export default async function GlobalMenuPage({ searchParams }: { searchParams: { [key: string]: string | string[] | undefined } }) {
  const categoryParam = searchParams.category as string | undefined
  const dietParam = searchParams.diet as string | undefined

  // Build where clause based on filters
  const where: any = {}
  if (categoryParam && categoryParam !== 'all') {
    where.category = categoryParam
  }
  if (dietParam === 'veg') {
    where.isVeg = true
  } else if (dietParam === 'non-veg') {
    where.isVeg = false
  }

  // Fetch categories from the Category model
  const dbCategories = await prisma.category.findMany({
    orderBy: { displayOrder: 'asc' },
    select: { name: true }
  })
  const categories = dbCategories.map(c => c.name)

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold font-heading tracking-tight text-foreground">Global Menu</h2>
          <p className="text-secondary mt-1">Manage the master catalog of all available products.</p>
        </div>
        <AddProductDialog categories={categories} />
      </div>

      <ProductFilters categories={categories} />

      {products.length === 0 ? (
        <Card className="border-border/50 bg-muted/20 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <FileText className="h-8 w-8 text-primary/50" />
            </div>
            <h3 className="font-heading font-semibold text-xl text-foreground mb-2">No products found</h3>
            <p className="text-secondary mb-6 text-center max-w-sm">
              Your global menu is currently empty. Start by adding a product to your catalog.
            </p>
            <AddProductDialog categories={categories} />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <EditProductDialog key={product.id} product={product} categories={categories}>
              <Card className="rounded-xl border border-primary/10 shadow-sm hover:shadow-md transition-shadow group overflow-hidden bg-card cursor-pointer">
                <div className="flex p-3 gap-3">
                  <div className="relative shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-lg overflow-hidden bg-muted border border-border flex items-center justify-center">
                    {product.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <FileText className="w-8 h-8 text-muted-foreground/30" />
                    )}
                    <div className="absolute top-1.5 left-1.5 h-5 w-5 rounded flex items-center justify-center border bg-card/90 backdrop-blur-sm shadow-sm">
                      {product.isVeg ? (
                        <Leaf className="w-3 h-3 text-[#005424]" />
                      ) : (
                        <Drumstick className="w-3 h-3 text-rose-700" />
                      )}
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col justify-between min-w-0 py-0.5">
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-[10px] font-mono font-semibold bg-primary/10 text-primary px-1.5 py-0.5 rounded tracking-wider uppercase">
                          {product.sku}
                        </span>
                        <span className={`text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full ${
                          product.status === 'ACTIVE' ? 'bg-[#E6F4D3] text-[#005424]' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {product.status}
                        </span>
                      </div>
                      <h3 className="font-heading font-semibold text-base leading-tight truncate" title={product.name}>
                        {product.name}
                      </h3>
                      <p className="text-[11px] text-secondary font-medium mt-0.5">{product.category}</p>
                      <p className="text-[11px] text-muted-foreground truncate mt-1">
                        {product.description || "No description provided."}
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="text-base font-bold font-heading text-primary">
                        ₹{product.basePrice.toString()}
                      </div>
                      {product.allergens && product.allergens.length > 0 && (
                        <div className="flex items-center gap-1 text-[9px] font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                          <AlertCircle className="w-2.5 h-2.5" />
                          Allergens
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </EditProductDialog>
          ))}
        </div>
      )}
    </div>
  )
}
