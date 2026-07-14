"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createItem } from "../actions";

export default function NewItemPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-heading font-bold">Create New Item</h2>
      </div>

      <form action={createItem} className="bg-white p-6 rounded-lg shadow border space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold border-b pb-2">Basic Info</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 col-span-2 md:col-span-1">
              <Label htmlFor="name">Item Name</Label>
              <Input id="name" name="name" required placeholder="e.g. Grilled Chicken Salad" />
            </div>
            <div className="space-y-2 col-span-2 md:col-span-1">
              <Label htmlFor="category">Category</Label>
              <Input id="category" name="category" required placeholder="e.g. Salads" />
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="shortDesc">Short Description</Label>
              <Input id="shortDesc" name="shortDesc" required placeholder="Brief description of the item" />
            </div>
            <div className="space-y-2 col-span-2 md:col-span-1">
              <Label htmlFor="price">Price (₹)</Label>
              <Input id="price" name="price" type="number" step="0.01" required placeholder="0.00" />
            </div>
            <div className="space-y-2 col-span-2 md:col-span-1">
              <Label htmlFor="imageUrl">Image URL</Label>
              <Input id="imageUrl" name="imageUrl" placeholder="Leave blank for placeholder" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold border-b pb-2">Nutrition Info</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="calories">Calories (kcal)</Label>
              <Input id="calories" name="calories" type="number" step="0.1" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="protein">Protein (g)</Label>
              <Input id="protein" name="protein" type="number" step="0.1" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="carbs">Carbs (g)</Label>
              <Input id="carbs" name="carbs" type="number" step="0.1" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fat">Fat (g)</Label>
              <Input id="fat" name="fat" type="number" step="0.1" required />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-4">
          <Button variant="outline" type="button" onClick={() => window.history.back()}>Cancel</Button>
          <Button type="submit">Save Item</Button>
        </div>
      </form>
    </div>
  );
}
