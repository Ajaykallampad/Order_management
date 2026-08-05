"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Image as ImageIcon } from "lucide-react"
import { createCategory } from "./actions"

export function AddCategoryDialog() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    const formData = new FormData(e.currentTarget)
    
    try {
      const result = await createCategory(formData)
      if (result.success) {
        setIsDirty(false)
        setOpen(false)
      } else {
        setError(result.error || "Failed to create category")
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
        setOpen(false)
        setIsDirty(false)
      }
    } else {
      setOpen(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      handleCancel()
    } else {
      setOpen(true)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground min-h-[44px] rounded-full px-6 shadow-sm focus-visible:ring-2 focus-visible:ring-accent transition-all hover:-translate-y-0.5">
          <Plus className="w-5 h-5 mr-2" />
          Add Category
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-heading text-primary">Add New Category</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} onChange={() => setIsDirty(true)} className="space-y-6 pt-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground font-medium">Category Name</Label>
              <Input 
                id="name" 
                name="name" 
                required 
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
                defaultValue="0" 
                className="focus-visible:ring-accent"
              />
              <p className="text-xs text-muted-foreground">Lower numbers appear first.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="type" className="text-foreground font-medium">Category Type</Label>
              <select 
                id="type" 
                name="type" 
                defaultValue="all"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="all">All / Both</option>
                <option value="veg">Veg</option>
                <option value="non-veg">Non-Veg</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image" className="text-foreground font-medium">Category Image</Label>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl border-2 border-dashed border-primary/20 flex items-center justify-center bg-muted/30">
                  <ImageIcon className="w-6 h-6 text-muted-foreground" />
                </div>
                <Input 
                  id="image" 
                  name="image" 
                  type="file" 
                  accept="image/*"
                  className="flex-1 cursor-pointer focus-visible:ring-accent"
                />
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
              {loading ? "Creating..." : "Create Category"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
