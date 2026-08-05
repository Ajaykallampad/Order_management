"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Leaf, EggOff, Egg, UploadCloud } from "lucide-react"
import { createProduct } from "./actions"
import { RDI_NUTRIENTS, MACRO_LABEL_REFERENCE, calculatePercentRDA } from "@/lib/nutrition/constants"

export function AddProductDialog({ categories = [] }: { categories?: string[] }) {
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const [isVeg, setIsVeg] = useState(true)
  const [containsEgg, setContainsEgg] = useState(false)
  
  // State for dynamic RDA calculation
  const [nutritionVals, setNutritionVals] = useState<Record<string, number>>({})

  const [formValues, setFormValues] = useState({
    name: "",
    sku: "",
    category: "",
    basePrice: "",
    gstRate: "0",
    allergens: "",
    dietTags: "",
    servingWeight: "",
    prepTimeMinutes: "",
    spiceLevel: "0",
    shelfLife: "",
    ingredients: "",
    imageFile: null as any
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormValues(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleNutritionChange = (key: string, value: string) => {
    const num = parseFloat(value)
    setNutritionVals(prev => ({
      ...prev,
      [key]: isNaN(num) ? 0 : num
    }))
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
    
    // Package nutrition data as JSON string
    const nutritionData: any = {}
    Object.keys(MACRO_LABEL_REFERENCE).forEach(key => {
      if (nutritionVals[key] !== undefined) nutritionData[key] = nutritionVals[key]
    })
    Object.keys(RDI_NUTRIENTS).forEach(key => {
      if (nutritionVals[key] !== undefined) nutritionData[key] = nutritionVals[key]
    })
    formData.append("nutrition", JSON.stringify(nutritionData))
    
    try {
      const result = await createProduct(formData)
      if (result.success) {
        setOpen(false)
        alert("Product added successfully")
        // Reset form
        setFormValues({
          name: "", sku: "", category: "", basePrice: "", gstRate: "0", allergens: "", dietTags: "", servingWeight: "", prepTimeMinutes: "", spiceLevel: "0", shelfLife: "", ingredients: "", imageFile: null as any
        })
        setNutritionVals({})
        setIsVeg(true)
        setContainsEgg(false)
      } else {
        alert(result.error || "Failed to add product")
      }
    } catch (error) {
      alert("Something went wrong")
    } finally {
      setIsPending(false)
    }
  }

  const checkIsDirty = () => {
    if (isVeg !== true) return true;
    if (containsEgg !== false) return true;
    if (Object.keys(nutritionVals).length > 0) return true;
    
    const defaults = {
      name: "", sku: "", category: "", basePrice: "", gstRate: "0", allergens: "", dietTags: "", servingWeight: "", prepTimeMinutes: "", spiceLevel: "0", shelfLife: "", ingredients: "", imageFile: null as any
    }
    for (const key in defaults) {
      if ((formValues as any)[key] !== (defaults as any)[key]) return true;
    }
    return false;
  }

  const handleCancel = () => {
    if (checkIsDirty()) {
      if (confirm("You have unsaved changes. Do you want to DISCARD your changes and close this form?")) {
        setOpen(false)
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
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full focus-visible:ring-2 focus-visible:ring-accent shadow-md">
          <Plus className="mr-2 h-4 w-4" /> Add Product
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px] overflow-hidden flex flex-col h-[90vh]">
        <DialogHeader className="mb-2 shrink-0">
          <DialogTitle className="text-2xl font-heading text-primary">Add New Product</DialogTitle>
          <DialogDescription>
            Create a new product for the global catalog. The unique CC-#### ID will be generated automatically.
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
              
              {/* BASIC TAB */}
              <TabsContent value="basic" className="space-y-4 mt-0">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Product Name</Label>
                    <Input id="name" name="name" value={formValues.name} onChange={handleInputChange} required placeholder="e.g. Avocado Toast" className="focus-visible:ring-accent" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU Code</Label>
                    <Input id="sku" name="sku" value={formValues.sku} onChange={handleInputChange} required placeholder="e.g. AVO-001" className="font-mono uppercase focus-visible:ring-accent" />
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
                    <Input id="basePrice" name="basePrice" value={formValues.basePrice} onChange={handleInputChange} type="number" step="0.01" min="0" required placeholder="0.00" className="focus-visible:ring-accent" />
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
                        if (e.target.files?.[0]) {
                          setFormValues(prev => ({ ...prev, imageFile: e.target.files![0] as any }))
                        }
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                    />
                    {formValues.imageFile ? (
                      <div className="text-center">
                        <p className="font-medium text-sm text-primary">Image Selected</p>
                        <p className="text-xs text-muted-foreground">{(formValues.imageFile as unknown as File).name}</p>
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

              {/* NUTRITION TAB */}
              <TabsContent value="nutrition" className="space-y-6 mt-0">
                <div>
                  <h4 className="text-sm font-semibold text-primary mb-3">Macronutrients (Per Serving)</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {Object.entries(MACRO_LABEL_REFERENCE).map(([key, ref]) => {
                      const pct = calculatePercentRDA(key, nutritionVals[key], true);
                      return (
                        <div key={key} className="space-y-1.5">
                          <Label className="text-xs flex justify-between">
                            {ref.label} ({ref.unit})
                            {pct !== null && <span className="text-accent font-bold text-[10px]">{pct}% RDA</span>}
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

                <div>
                  <h4 className="text-sm font-semibold text-primary mb-3">Vitamins & Minerals (15-Nutrient Set)</h4>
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

              {/* DIETARY TAB */}
              <TabsContent value="dietary" className="space-y-6 mt-0">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>FSSAI Classification</Label>
                    <div className="flex gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => setIsVeg(true)}
                        className={`flex items-center justify-center gap-2 flex-1 py-2 px-3 rounded-lg border transition-all ${
                          isVeg ? "bg-[#E6F4D3] border-[#005424] text-[#005424] ring-1 ring-[#005424]" : "bg-background border-border text-secondary hover:bg-muted"
                        }`}
                      >
                        <div className="w-4 h-4 border-2 border-[#005424] flex items-center justify-center bg-white"><div className="w-2 h-2 rounded-full bg-[#005424]"></div></div>
                        <span className="font-semibold text-sm">Veg</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsVeg(false)}
                        className={`flex items-center justify-center gap-2 flex-1 py-2 px-3 rounded-lg border transition-all ${
                          !isVeg ? "bg-rose-100 border-rose-800 text-rose-800 ring-1 ring-rose-800" : "bg-background border-border text-secondary hover:bg-muted"
                        }`}
                      >
                        <div className="w-4 h-4 border-2 border-rose-800 flex items-center justify-center bg-white"><div className="w-0 h-0 border-l-[4px] border-r-[4px] border-b-[6px] border-l-transparent border-r-transparent border-b-rose-800"></div></div>
                        <span className="font-semibold text-sm">Non-Veg</span>
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Contains Egg?</Label>
                    <div className="flex gap-2 mt-2">
                      <button type="button" onClick={() => setContainsEgg(true)} className={`flex items-center justify-center gap-2 flex-1 py-2 px-3 rounded-lg border transition-all ${containsEgg ? "bg-amber-100 border-amber-600 text-amber-700 ring-1 ring-amber-600" : "bg-background border-border text-secondary hover:bg-muted"}`}>
                        <Egg className="w-4 h-4" /> <span className="font-semibold text-sm">Yes</span>
                      </button>
                      <button type="button" onClick={() => setContainsEgg(false)} className={`flex items-center justify-center gap-2 flex-1 py-2 px-3 rounded-lg border transition-all ${!containsEgg ? "bg-muted border-primary/20 text-foreground ring-1 ring-border" : "bg-background border-border text-secondary hover:bg-muted"}`}>
                        <EggOff className="w-4 h-4" /> <span className="font-semibold text-sm">No</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="allergens">Allergens</Label>
                  <Input id="allergens" name="allergens" value={formValues.allergens} onChange={handleInputChange} placeholder="e.g. Peanuts, Dairy, Soy (comma separated)" className="focus-visible:ring-accent" />
                </div>
                
                <div className="space-y-2">
                  <Label>Diet & Goal Tags</Label>
                  <Input name="dietTags" value={formValues.dietTags} onChange={handleInputChange} placeholder="e.g. High Protein, Keto-Friendly (comma separated)" className="focus-visible:ring-accent" />
                  <p className="text-xs text-muted-foreground">Used for catalog filtering and recommendations.</p>
                </div>
              </TabsContent>

              {/* KITCHEN TAB */}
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
                  <Label htmlFor="ingredients">Ingredients (Desc order by weight)</Label>
                  <textarea 
                    id="ingredients" 
                    name="ingredients" 
                    value={formValues.ingredients}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    placeholder="e.g. Whole Wheat Flour, Water, Olive Oil, Salt..." 
                  />
                </div>
              </TabsContent>
            </div>

            <div className="pt-4 pb-2 flex gap-3 shrink-0 border-t mt-auto">
              <Button type="button" variant="outline" className="flex-1 rounded-full" onClick={handleCancel}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground focus-visible:ring-2 focus-visible:ring-accent" disabled={isPending}>
                {isPending ? "Saving..." : "Save Product"}
              </Button>
            </div>
          </Tabs>
        </form>
      </DialogContent>
    </Dialog>
  )
}
