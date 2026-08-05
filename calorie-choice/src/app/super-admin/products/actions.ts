"use server"

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

const productSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  category: z.string().min(2, "Category is required"),
  isVeg: z.boolean(),
  containsEgg: z.boolean().default(false),
  dietTags: z.array(z.string()).default([]),
  allergens: z.array(z.string()).default([]),
  servingWeight: z.string().optional(),
  ingredients: z.string().optional(),
  prepTimeMinutes: z.coerce.number().optional(),
  spiceLevel: z.coerce.number().default(0),
  shelfLife: z.string().optional(),
  gstRate: z.coerce.number().default(0),
  sku: z.string().min(3, "SKU must be at least 3 characters"),
  basePrice: z.coerce.number().min(0, "Price must be positive"),
  nutrition: z.any().optional(),
})

import { writeFile } from "fs/promises"
import { join } from "path"

async function handleImageUpload(file: File | null): Promise<string | undefined> {
  if (!file || file.size === 0) return undefined;
  
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  
  // Create a unique filename
  const uniquePrefix = Date.now() + '-' + Math.round(Math.random() * 1E9);
  const extension = file.name.split('.').pop() || 'jpg';
  const filename = `${uniquePrefix}.${extension}`;
  
  // Save to public/uploads/products
  const path = join(process.cwd(), 'public', 'uploads', 'products', filename);
  await writeFile(path, buffer);
  
  // Return the public URL
  return `/uploads/products/${filename}`;
}

export async function createProduct(formData: FormData) {
  try {
    const rawData = {
      name: formData.get("name"),
      description: formData.get("description") || undefined,
      category: formData.get("category"),
      isVeg: formData.get("isVeg") === "true",
      containsEgg: formData.get("containsEgg") === "true",
      dietTags: formData.get("dietTags") ? (formData.get("dietTags") as string).split(",").map(s => s.trim()).filter(Boolean) : [],
      allergens: formData.get("allergens") ? (formData.get("allergens") as string).split(",").map(s => s.trim()).filter(Boolean) : [],
      servingWeight: formData.get("servingWeight") || undefined,
      ingredients: formData.get("ingredients") || undefined,
      prepTimeMinutes: formData.get("prepTimeMinutes") || undefined,
      spiceLevel: formData.get("spiceLevel") || undefined,
      shelfLife: formData.get("shelfLife") || undefined,
      gstRate: formData.get("gstRate") || undefined,
      sku: formData.get("sku"),
      basePrice: formData.get("basePrice"),
      nutrition: formData.get("nutrition") ? JSON.parse(formData.get("nutrition") as string) : undefined,
    }
    const validated = productSchema.parse(rawData)
    
    // Handle Image Upload
    const imageFile = formData.get("image") as File | null;
    const imageUrl = await handleImageUpload(imageFile);

    const session = await getServerSession(authOptions);
    const actorId = session?.user?.id || "SYSTEM";
    const actorRole = session?.user?.role || "SYSTEM";

    // Run in a transaction to ensure unique sequential ID
    await prisma.$transaction(async (tx) => {
      // Check if SKU already exists
      const existingSku = await tx.product.findUnique({
        where: { sku: validated.sku },
      })

      if (existingSku) {
        throw new Error("A product with this SKU already exists.")
      }

      // Find highest CC-#### code
      const lastProduct = await tx.product.findFirst({
        where: { code: { startsWith: 'CC-' } },
        orderBy: { code: 'desc' },
        select: { code: true }
      });

      let nextNumber = 1;
      if (lastProduct && lastProduct.code) {
        const parts = lastProduct.code.split('-');
        if (parts.length === 2) {
          const num = parseInt(parts[1], 10);
          if (!isNaN(num)) {
            nextNumber = num + 1;
          }
        }
      }
      
      const newCode = `CC-${nextNumber.toString().padStart(4, '0')}`;

      await tx.product.create({
        data: {
          code: newCode,
          name: validated.name,
          description: validated.description,
          category: validated.category,
          isVeg: validated.isVeg,
          containsEgg: validated.containsEgg,
          dietTags: validated.dietTags,
          allergens: validated.allergens,
          servingWeight: validated.servingWeight,
          ingredients: validated.ingredients,
          prepTimeMinutes: validated.prepTimeMinutes,
          spiceLevel: validated.spiceLevel,
          shelfLife: validated.shelfLife,
          gstRate: validated.gstRate,
          sku: validated.sku,
          basePrice: validated.basePrice,
          nutrition: validated.nutrition,
          imageUrl: imageUrl || null,
          createdBy: actorId, 
        },
      })

      await tx.auditLog.create({
        data: {
          actorId,
          actorRole,
          action: "CREATE_PRODUCT",
          entity: "Product",
          entityId: newProduct.id,
          metadata: { sku: validated.sku, name: validated.name }
        }
      })
    })

    revalidatePath("/super-admin/products")
    return { success: true }
  } catch (error: any) {
    console.error("Error creating product:", error)
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
    return { success: false, error: error.message || "Failed to create product" }
  }
}

export async function updateProduct(id: string, formData: FormData) {
  try {
    const rawData = {
      name: formData.get("name"),
      description: formData.get("description") || undefined,
      category: formData.get("category"),
      isVeg: formData.get("isVeg") === "true",
      containsEgg: formData.get("containsEgg") === "true",
      dietTags: formData.get("dietTags") ? (formData.get("dietTags") as string).split(",").map(s => s.trim()).filter(Boolean) : [],
      allergens: formData.get("allergens") ? (formData.get("allergens") as string).split(",").map(s => s.trim()).filter(Boolean) : [],
      servingWeight: formData.get("servingWeight") || undefined,
      ingredients: formData.get("ingredients") || undefined,
      prepTimeMinutes: formData.get("prepTimeMinutes") || undefined,
      spiceLevel: formData.get("spiceLevel") || undefined,
      shelfLife: formData.get("shelfLife") || undefined,
      gstRate: formData.get("gstRate") || undefined,
      sku: formData.get("sku"),
      basePrice: formData.get("basePrice"),
      nutrition: formData.get("nutrition") ? JSON.parse(formData.get("nutrition") as string) : undefined,
    }
    const validated = productSchema.parse(rawData)

    // Check if another product uses this SKU
    const existingSku = await prisma.product.findUnique({
      where: { sku: validated.sku },
    })
    
    if (existingSku && existingSku.id !== id) {
      throw new Error("A different product with this SKU already exists.")
    }

    // Handle Image Upload
    const imageFile = formData.get("image") as File | null;
    const imageUrl = await handleImageUpload(imageFile);
    
    const updateData: any = {
      name: validated.name,
      description: validated.description,
      category: validated.category,
      isVeg: validated.isVeg,
      containsEgg: validated.containsEgg,
      dietTags: validated.dietTags,
      allergens: validated.allergens,
      servingWeight: validated.servingWeight,
      ingredients: validated.ingredients,
      prepTimeMinutes: validated.prepTimeMinutes,
      spiceLevel: validated.spiceLevel,
      shelfLife: validated.shelfLife,
      gstRate: validated.gstRate,
      sku: validated.sku,
      basePrice: validated.basePrice,
      nutrition: validated.nutrition,
    }
    
    if (imageUrl) {
      updateData.imageUrl = imageUrl;
    }

    const session = await getServerSession(authOptions);
    const actorId = session?.user?.id || "SYSTEM";
    const actorRole = session?.user?.role || "SYSTEM";

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: updateData,
      })

      await tx.auditLog.create({
        data: {
          actorId,
          actorRole,
          action: "UPDATE_PRODUCT",
          entity: "Product",
          entityId: id,
          metadata: { sku: validated.sku, name: validated.name }
        }
      })
    })

    revalidatePath("/super-admin/products")
    return { success: true }
  } catch (error: any) {
    console.error("Error updating product:", error)
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
    return { success: false, error: error.message || "Failed to update product" }
  }
}

export async function toggleProductStatus(productId: string, currentStatus: string) {
  try {
    const session = await getServerSession(authOptions);
    const actorId = session?.user?.id || "SYSTEM";
    const actorRole = session?.user?.role || "SYSTEM";
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id: productId },
        data: { status: newStatus }
      })
      await tx.auditLog.create({
        data: {
          actorId,
          actorRole,
          action: "TOGGLE_PRODUCT_STATUS",
          entity: "Product",
          entityId: productId,
          metadata: { newStatus }
        }
      })
    })
    revalidatePath("/super-admin/products")
    return { success: true }
  } catch (error) {
    console.error("Error toggling product status:", error)
    return { success: false, error: "Failed to update product status" }
  }
}

export async function deleteProduct(id: string) {
  try {
    const session = await getServerSession(authOptions);
    const actorId = session?.user?.id || "SYSTEM";
    const actorRole = session?.user?.role || "SYSTEM";

    await prisma.$transaction(async (tx) => {
      await tx.product.delete({
        where: { id },
      })
      await tx.auditLog.create({
        data: {
          actorId,
          actorRole,
          action: "DELETE_PRODUCT",
          entity: "Product",
          entityId: id,
        }
      })
    })
    revalidatePath("/super-admin/products")
    return { success: true }
  } catch (error: unknown) {
    console.error("Error deleting product:", error)
    return { success: false, error: "Failed to delete product" }
  }
}
