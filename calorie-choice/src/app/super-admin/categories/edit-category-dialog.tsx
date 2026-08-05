"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Image as ImageIcon } from "lucide-react"
import { updateCategory } from "./actions"

export function EditCategoryDialog({ 
  category, 
  open, 
  onOpenChange 
}: { 
  category: { id: string; name: string; displayOrder: number; type: string; imageUrl?: string | null };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    const formData = new FormData(e.currentTarget)
    
    try {
      const result = await updateCategory(category.id, formData)
      if (result.success) {
        setIsDirty(false)
        onOpenChange(false)
      } else {
        setError(result.error || "Failed to update category")
      }
    } catch (err) {
      const error = err as Error
      setError(error.message || "An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    if (isDirty) {
      if (confirm("You have unsaved changes. Do you want to DISCARD your changes and close this form?")) {
        onOpenChange(false)
        setIsDirty(false)
      }
    } else {
      onOpenChange(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      handleCancel()
    } else {
      onOpenChange(true)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-heading text-primary">Edit Category</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} onChange={() => setIsDirty(true)} className="space-y-6 pt-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground font-medium">Category Name</Label>
              <Input 
                id="name" 
                name="name" 
                required 
                defaultValue={category.name}
                placeholder="e.g. Breakfast, Lunch, Drinks"
                className="focus-visible:ring-accent"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="displayOrder" className="text-foreground font-medium">Display Order</Label>
              <Input 
                id="displayOrder" 
                name="displayOrder" 
                type="number" 
                defaultValue={category.displayOrder} 
                className="focus-visible:ring-accent"
              />
              <p className="text-xs text-muted-foreground">Lower numbers appear first.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="type" className="text-foreground font-medium">Category Type</Label>
              <select 
                id="type" 
                name="type" 
                defaultValue={category.type || "all"}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="all">All / Both</option>
                <option value="veg">Veg</option>
                <option value="non-veg">Non-Veg</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image" className="text-foreground font-medium">Category Image (Optional)</Label>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl border-2 border-dashed border-primary/20 flex items-center justify-center bg-muted/30 overflow-hidden relative">
                  {category.imageUrl ? (
                    <img src={category.imageUrl} alt={category.name} className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <Input 
                    id="image" 
                    name="image" 
                    type="file" 
                    accept="image/*"
                    className="cursor-pointer focus-visible:ring-accent"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Leave empty to keep current image</p>
                </div>
              </div>
            </div>
            
            {error && (
              <div className="p-3 rounded-lg bg-rose-50 text-rose-500 text-sm font-medium border border-rose-100">
                {error}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleCancel}
              className="rounded-full min-h-[44px] px-6"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full min-h-[44px] px-8 shadow-sm"
            >
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
