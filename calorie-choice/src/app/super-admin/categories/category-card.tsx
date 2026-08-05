"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Edit2, Image as ImageIcon, Trash2 } from "lucide-react"
import { EditCategoryDialog } from "./edit-category-dialog"
import { deleteCategory } from "./actions"

export function CategoryCard({ category, index }: { category: { id: string; name: string; displayOrder: number; type: string; imageUrl?: string | null }, index: number }) {
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this category?")) {
      setIsDeleting(true)
      await deleteCategory(category.id)
      setIsDeleting(false)
    }
  }

  return (
    <>
      <Card 
        className="relative overflow-hidden rounded-xl border border-primary/10 shadow-md hover:shadow-[0_8px_30px_rgb(36,0,84,0.12)] hover:border-primary/30 transition-all duration-300 hover:-translate-y-1.5 bg-card group flex flex-col h-full"
        style={{ animationDelay: `${index * 40}ms`, animationFillMode: 'both' }}
      >
        <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none overflow-hidden z-20">
          <div className="absolute -top-8 -right-8 w-16 h-16 rounded-full border-[6px] border-accent opacity-90 group-hover:scale-110 transition-transform duration-300"></div>
        </div>

        <div className="bg-primary p-6 relative overflow-hidden shrink-0 flex items-center justify-center min-h-[140px]">
          {category.imageUrl ? (
            <>
              <div className="absolute inset-0 bg-black/40 z-10"></div>
              <img 
                src={category.imageUrl} 
                alt={category.name} 
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500" 
              />
            </>
          ) : (
            <ImageIcon className="w-16 h-16 text-white/10 group-hover:scale-110 transition-transform duration-500" />
          )}
          <div className="relative z-20 w-full text-center">
            <h3 className="font-heading font-semibold text-2xl text-white tracking-tight drop-shadow-md" title={category.name}>{category.name}</h3>
          </div>
        </div>

        <CardContent className="p-6 h-full flex flex-col flex-1">
          <div className="flex flex-col gap-2 mb-4 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-sm text-secondary font-medium">Type:</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                category.type === 'veg' ? 'bg-green-100 text-green-700' :
                category.type === 'non-veg' ? 'bg-red-100 text-red-700' :
                'bg-slate-100 text-slate-700'
              }`}>
                {category.type === 'veg' ? 'Veg' : category.type === 'non-veg' ? 'Non-Veg' : 'All / Both'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-secondary font-medium">Display Order:</span>
              <span className="font-mono bg-muted px-2 py-1 rounded text-sm">{category.displayOrder}</span>
            </div>
          </div>

          <div className="flex justify-end items-center pt-4 border-t border-border/40 gap-2 mt-auto">
            <button
              onClick={() => setIsEditOpen(true)}
              className="inline-flex items-center justify-center rounded-full w-8 h-8 text-primary hover:bg-primary/10 transition-colors focus-visible:ring-2 focus-visible:ring-accent outline-none"
              title="Edit Category"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="inline-flex items-center justify-center rounded-full w-8 h-8 text-rose-500 hover:bg-rose-50 hover:text-rose-600 transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 outline-none disabled:opacity-50"
              title="Delete Category"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </CardContent>
      </Card>

      <EditCategoryDialog 
        category={category}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      />
    </>
  )
}
