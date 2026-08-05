"use server"

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"

const categorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  displayOrder: z.coerce.number().default(0),
  type: z.string().default("all"),
})

async function handleImageUpload(file: File | null): Promise<string | undefined> {
  if (!file || file.size === 0) return undefined;
  
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  
  const uploadDir = join(process.cwd(), 'public', 'uploads', 'categories');
  if (!existsSync(uploadDir)) {
    await mkdir(uploadDir, { recursive: true });
  }

  const uniquePrefix = Date.now() + '-' + Math.round(Math.random() * 1E9);
  const extension = file.name.split('.').pop() || 'jpg';
  const filename = `${uniquePrefix}.${extension}`;
  
  const path = join(uploadDir, filename);
  await writeFile(path, buffer);
  
  return `/uploads/categories/${filename}`;
}

export async function createCategory(formData: FormData) {
  try {
    const rawData = {
      name: formData.get("name"),
      displayOrder: formData.get("displayOrder"),
      type: formData.get("type"),
    }
    const validated = categorySchema.parse(rawData)
    
    const existingName = await prisma.category.findUnique({
      where: { name: validated.name }
    });

    if (existingName) {
      throw new Error("A category with this name already exists.");
    }

    const imageFile = formData.get("image") as File | null;
    const imageUrl = await handleImageUpload(imageFile);

    await prisma.category.create({
      data: {
        name: validated.name,
        displayOrder: validated.displayOrder,
        type: validated.type,
        imageUrl: imageUrl || null,
      },
    })

    revalidatePath("/super-admin/categories")
    return { success: true }
  } catch (error: unknown) {
    console.error("Error creating category:", error)
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
    return { success: false, error: error.message || "Failed to create category" }
  }
}

export async function updateCategory(id: string, formData: FormData) {
  try {
    const rawData = {
      name: formData.get("name"),
      displayOrder: formData.get("displayOrder"),
      type: formData.get("type"),
    }
    const validated = categorySchema.parse(rawData)
    
    const existingName = await prisma.category.findUnique({
      where: { name: validated.name }
    });

    if (existingName && existingName.id !== id) {
      throw new Error("Another category with this name already exists.");
    }

    const imageFile = formData.get("image") as File | null;
    const imageUrl = await handleImageUpload(imageFile);

    const updateData: Record<string, string | number> = {
      name: validated.name,
      displayOrder: validated.displayOrder,
      type: validated.type,
    }

    if (imageUrl) {
      updateData.imageUrl = imageUrl;
    }

    await prisma.category.update({
      where: { id },
      data: updateData,
    })

    revalidatePath("/super-admin/categories")
    return { success: true }
  } catch (error: unknown) {
    console.error("Error updating category:", error)
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
    return { success: false, error: error.message || "Failed to update category" }
  }
}

export async function deleteCategory(id: string) {
  try {
    await prisma.category.delete({
      where: { id },
    })
    revalidatePath("/super-admin/categories")
    return { success: true }
  } catch (error: unknown) {
    console.error("Error deleting category:", error)
    return { success: false, error: "Failed to delete category" }
  }
}
