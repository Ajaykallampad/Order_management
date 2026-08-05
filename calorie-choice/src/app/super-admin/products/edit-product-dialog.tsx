"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UploadCloud, Egg, EggOff } from "lucide-react"
import { updateProduct, toggleProductStatus, deleteProduct } from "./actions"

// Reference constants
const MACRO_LABEL_REFERENCE: Record<string, { label: string, unit: string }> = {
  energy: { label: "Energy", unit: "kcal" },
  protein: { label: "Protein", unit: "g" },
  carbs: { label: "Carbohydrates", unit: "g" },
  fat: { label: "Total Fat", unit: "g" },
}

const RDI_NUTRIENTS: Record<string, { label: string, unit: string, rdi: number }> = {
  vitA: { label: "Vitamin A", unit: "mcg", rdi: 900 },
  vitC: { label: "Vitamin C", unit: "mg", rdi: 90 },
  vitD: { label: "Vitamin D", unit: "mcg", rdi: 20 },
  vitE: { label: "Vitamin E", unit: "mg", rdi: 15 },
  vitK: { label: "Vitamin K", unit: "mcg", rdi: 120 },
  vitB1: { label: "Thiamin (B1)", unit: "mg", rdi: 1.2 },
  vitB2: { label: "Riboflavin (B2)", unit: "mg", rdi: 1.3 },
  vitB3: { label: "Niacin (B3)", unit: "mg", rdi: 16 },
  vitB6: { label: "Vitamin B6", unit: "mg", rdi: 1.7 },
  vitB9: { label: "Folate (B9)", unit: "mcg", rdi: 400 },
  vitB12: { label: "Vitamin B12", unit: "mcg", rdi: 2.4 },
  calcium: { label: "Calcium", unit: "mg", rdi: 1300 },
  iron: { label: "Iron", unit: "mg", rdi: 18 },
  magnesium: { label: "Magnesium", unit: "mg", rdi: 420 },
  zinc: { label: "Zinc", unit: "mg", rdi: 11 },
}

export function EditProductDialog({ product, categories = [], children }: { product: any, categories?: string[], children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isToggling, setIsToggling] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  
  const [isVeg, setIsVeg] = useState(product.isVeg)
  const [containsEgg, setContainsEgg] = useState(product.containsEgg)
  
  // State for dynamic RDA calculation
  const [nutritionVals, setNutritionVals] = useState<Record<string, number>>(product.nutrition || {})

  const [formValues, setFormValues] = useState({
    name: product.name || "",
    sku: product.sku || "",
    category: product.category || "",
    basePrice: product.basePrice?.toString() || "",
    gstRate: product.gstRate?.toString() || "0",
    allergens: Array.isArray(product.allergens) ? product.allergens.join(", ") : "",
    dietTags: Array.isArray(product.dietTags) ? product.dietTags.join(", ") : "",
    servingWeight: product.servingWeight || "",
    prepTimeMinutes: product.prepTimeMinutes?.toString() || "",
    spiceLevel: product.spiceLevel?.toString() || "0",
    shelfLife: product.shelfLife || "",
    ingredients: product.ingredients || "",
    imageFile: null as any
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setIsDirty(true)
    setFormValues(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleNutritionChange = (key: string, value: string) => {
    setIsDirty(true)
    const num = parseFloat(value)
    setNutritionVals(prev => ({
      ...prev,
      [key]: isNaN(num) ? 0 : num
    }))
  }

  function calculatePercentRDA(key: string, val: number | undefined, isMacro: boolean) {
    if (val === undefined || isNaN(val)) return null;
    if (isMacro) {
      if (key === 'energy') return Math.round((val / 2000) * 100);
      if (key === 'protein') return Math.round((val / 50) * 100);
      if (key === 'fat') return Math.round((val / 78) * 100);
      if (key === 'carbs') return Math.round((val / 275) * 100);
      return null;
    } else {
      const rdi = RDI_NUTRIENTS[key]?.rdi;
      if (!rdi) return null;
      return Math.round((val / rdi) * 100);
    }
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this product? This action cannot be undone.")) {
      setIsDeleting(true)
      const res = await deleteProduct(product.id)
      if (res.success) {
        setIsDirty(false)
        setOpen(false)
      } else {
        alert(res.error || "Failed to delete")
      }
      setIsDeleting(false)
    }
  }

  const handleToggleStatus = async () => {
    setIsToggling(true)
    const res = await toggleProductStatus(product.id, product.status)
    if (!res.success) {
      alert(res.error || "Failed to change status")
    }
    setIsToggling(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsPending(true)
    
    const formData = new FormData()
    Object.entries(formValues).forEach(([key, value]) => {
      if (key !== 'imageFile' && value !== null) {
        formData.append(key, value as string)
      }
    })
    
    if (formValues.imageFile) {
      formData.append("image", formValues.imageFile);
    }
    
    formData.append("isVeg", isVeg.toString())
    formData.append("containsEgg", containsEgg.toString())
    
    // Package nutrition data
    const nutritionData: any = {}
    Object.keys(MACRO_LABEL_REFERENCE).forEach(key => {
      if (nutritionVals[key] !== undefined) nutritionData[key] = nutritionVals[key]
    })
    Object.keys(RDI_NUTRIENTS).forEach(key => {
      if (nutritionVals[key] !== undefined) nutritionData[key] = nutritionVals[key]
    })
    formData.append("nutrition", JSON.stringify(nutritionData))
    
    try {
      const result = await updateProduct(product.id, formData)
      if (result.success) {
        setIsDirty(false)
        setOpen(false)
        alert("Product updated successfully")
      } else {
        alert(result.error || "Failed to update product")
      }
    } catch (error) {
      alert("Something went wrong")
    } finally {
      setIsPending(false)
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
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px] overflow-hidden flex flex-col h-[90vh]">
        <DialogHeader className="mb-2 shrink-0">
          <DialogTitle className="text-2xl font-heading text-primary">Edit Product: {product.name}</DialogTitle>
          <DialogDescription>
            Update details for this product.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <Tabs defaultValue="basic" className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="grid w-full grid-cols-4 shrink-0">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="nutrition">Nutrition</TabsTrigger>
              <TabsTrigger value="dietary">Dietary</TabsTrigger>
              <TabsTrigger value="kitchen">Kitchen</TabsTrigger>
            </TabsList>
            
            <div className="flex-1 overflow-y-auto px-1 py-4 mt-2">
              
              <TabsContent value="basic" className="space-y-4 mt-0">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Product Name</Label>
                    <Input id="name" name="name" value={formValues.name} onChange={handleInputChange} required className="focus-visible:ring-accent" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU Code</Label>
                    <Input id="sku" name="sku" value={formValues.sku} onChange={handleInputChange} required className="font-mono uppercase focus-visible:ring-accent" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <select 
                      id="category" 
                      name="category" 
                      value={formValues.category} 
                      onChange={(e) => handleInputChange(e as any)} 
                      required 
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="" disabled>Select a category</option>
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="basePrice">Base Price (₹)</Label>
                    <Input id="basePrice" name="basePrice" value={formValues.basePrice} onChange={handleInputChange} type="number" step="0.01" min="0" required className="focus-visible:ring-accent" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gstRate">GST Rate (%)</Label>
                    <Input id="gstRate" name="gstRate" value={formValues.gstRate} onChange={handleInputChange} type="number" className="focus-visible:ring-accent" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Product Image</Label>
                  <div className="border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center justify-center text-secondary hover:bg-muted/50 transition-colors cursor-pointer relative overflow-hidden group">
                    <Input 
                      type="file" 
                      name="image" 
                      accept="image/*"
                      onChange={(e) => {
                        setIsDirty(true)
                        if (e.target.files?.[0]) {
                          setFormValues(prev => ({ ...prev, imageFile: e.target.files![0] as any }))
                        }
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                    />
                    {formValues.imageFile ? (
                      <div className="text-center">
                        <p className="font-medium text-sm text-primary">New Image Selected</p>
                        <p className="text-xs text-muted-foreground">{(formValues.imageFile as unknown as File).name}</p>
                      </div>
                    ) : product.imageUrl ? (
                      <div className="text-center flex flex-col items-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={product.imageUrl} alt="Current product" className="h-20 w-20 object-cover rounded mb-2 border" />
                        <span className="text-sm font-medium group-hover:text-primary transition-colors">Click to replace image</span>
                      </div>
                    ) : (
                      <>
                        <UploadCloud className="h-8 w-8 mb-2 group-hover:text-primary transition-colors" />
                        <span className="text-sm font-medium">Click to upload image</span>
                      </>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="nutrition" className="space-y-6 mt-0">
                <div>
                  <h4 className="text-sm font-semibold text-primary mb-3">Macronutrients</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(MACRO_LABEL_REFERENCE).map(([key, ref]) => {
                      const pct = calculatePercentRDA(key, nutritionVals[key], true);
                      return (
                        <div key={key} className="space-y-1.5">
                          <Label className="text-xs flex justify-between">{ref.label} ({ref.unit}) {pct !== null && <span className="text-accent">{pct}% RDA</span>}</Label>
                          <Input name={`nut_${key}`} type="number" step="any" value={nutritionVals[key] === undefined ? "" : nutritionVals[key]} onChange={(e) => handleNutritionChange(key, e.target.value)} className="h-8" />
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-primary mb-3">Vitamins & Minerals</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {Object.entries(RDI_NUTRIENTS).map(([key, ref]) => {
                      const pct = calculatePercentRDA(key, nutritionVals[key], false);
                      return (
                        <div key={key} className="space-y-1.5">
                          <Label className="text-xs flex justify-between">
                            <span className="truncate pr-1" title={ref.label}>{ref.label} ({ref.unit})</span>
                            {pct !== null && <span className="text-accent font-bold text-[10px] shrink-0">{pct}% RDA</span>}
                          </Label>
                          <Input 
                            name={`nut_${key}`} 
                            type="number" 
                            step="any" 
                            value={nutritionVals[key] === undefined ? "" : nutritionVals[key]}
                            onChange={(e) => handleNutritionChange(key, e.target.value)}
                            className="h-8 focus-visible:ring-accent text-sm" 
                          />
                        </div>
                      )
                    })}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="dietary" className="space-y-6 mt-0">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>FSSAI Classification</Label>
                    <div className="flex gap-2">
                      <Button type="button" variant={isVeg ? "default" : "outline"} onClick={() => { setIsVeg(true); setIsDirty(true); }}>Veg</Button>
                      <Button type="button" variant={!isVeg ? "default" : "outline"} onClick={() => { setIsVeg(false); setIsDirty(true); }}>Non-Veg</Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Contains Egg?</Label>
                    <div className="flex gap-2">
                      <Button type="button" variant={containsEgg ? "default" : "outline"} onClick={() => { setContainsEgg(true); setIsDirty(true); }}><Egg className="mr-2 h-4 w-4" /> Yes</Button>
                      <Button type="button" variant={!containsEgg ? "default" : "outline"} onClick={() => { setContainsEgg(false); setIsDirty(true); }}><EggOff className="mr-2 h-4 w-4" /> No</Button>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Allergens</Label>
                  <Input name="allergens" value={formValues.allergens} onChange={handleInputChange} placeholder="e.g. Peanuts, Dairy, Soy (comma separated)"/>
                </div>
                <div className="space-y-2">
                  <Label>Diet & Goal Tags</Label>
                  <Input name="dietTags" value={formValues.dietTags} onChange={handleInputChange} placeholder="e.g. High Protein, Keto-Friendly (comma separated)" className="focus-visible:ring-accent" />
                  <p className="text-xs text-muted-foreground">Used for catalog filtering and recommendations.</p>
                </div>
              </TabsContent>

              <TabsContent value="kitchen" className="space-y-4 mt-0">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="servingWeight">Serving Weight (Value + Unit)</Label>
                    <Input id="servingWeight" name="servingWeight" value={formValues.servingWeight} onChange={handleInputChange} placeholder="e.g. 250g, 1 bowl" className="focus-visible:ring-accent" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="prepTimeMinutes">Prep Time (Minutes)</Label>
                    <Input id="prepTimeMinutes" name="prepTimeMinutes" value={formValues.prepTimeMinutes} onChange={handleInputChange} type="number" placeholder="15" className="focus-visible:ring-accent" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="spiceLevel">Spice Level (0-3)</Label>
                    <Input id="spiceLevel" name="spiceLevel" value={formValues.spiceLevel} onChange={handleInputChange} type="number" min="0" max="3" className="focus-visible:ring-accent" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="shelfLife">Shelf Life</Label>
                    <Input id="shelfLife" name="shelfLife" value={formValues.shelfLife} onChange={handleInputChange} placeholder="e.g. 2 days refrigerated" className="focus-visible:ring-accent" />
                  </div>
                </div>
                
                 <div className="space-y-2">
                  <Label>Ingredients</Label>
                  <textarea name="ingredients" value={formValues.ingredients} onChange={handleInputChange} className="w-full border rounded p-2" rows={4} placeholder="e.g. Whole Wheat Flour, Water, Olive Oil, Salt..."/>
                </div>
              </TabsContent>
            </div>

            <div className="pt-4 pb-2 flex gap-3 shrink-0 border-t mt-auto items-center justify-between">
              <div className="flex gap-2">
                <Button 
                  type="button" 
                  variant="destructive" 
                  onClick={handleDelete}
                  disabled={isDeleting || isPending}
                  className="rounded-full px-4"
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </Button>
                <Button 
                  type="button" 
                  variant={product.status === 'ACTIVE' ? "secondary" : "default"}
                  onClick={handleToggleStatus}
                  disabled={isToggling || isPending}
                  className="rounded-full px-4"
                >
                  {isToggling ? "Updating..." : product.status === 'ACTIVE' ? "Mark Inactive" : "Mark Active"}
                </Button>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" className="rounded-full" onClick={handleCancel}>
                  Cancel
                </Button>
                <Button type="submit" className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isPending || isDeleting || isToggling}>
                  {isPending ? "Saving..." : "Update Product"}
                </Button>
              </div>
            </div>
          </Tabs>
        </form>
      </DialogContent>
    </Dialog>
  )
}
