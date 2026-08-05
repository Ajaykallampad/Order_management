"use server";

import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function createItem(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !session.user.branchId) {
    throw new Error("Unauthorized");
  }

  const name = formData.get("name") as string;
  const description = formData.get("shortDesc") as string;
  const price = parseFloat(formData.get("price") as string);
  const category = formData.get("category") as string;
  const imageUrl = (formData.get("imageUrl") as string) || "https://placehold.co/400x300/4A148C/FFFFFF?text=Food";
  
  const calories = parseFloat(formData.get("calories") as string) || 0;
  const protein = parseFloat(formData.get("protein") as string) || 0;
  const carbs = parseFloat(formData.get("carbs") as string) || 0;
  const fat = parseFloat(formData.get("fat") as string) || 0;

  await prisma.$transaction(async (tx) => {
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
        if (!isNaN(num)) nextNumber = num + 1;
      }
    }
    const code = `CC-${nextNumber.toString().padStart(4, '0')}`;
    const sku = `SKU-${Date.now()}`;

    const product = await tx.product.create({
      data: {
        code,
        sku,
        name,
        description,
        category,
        imageUrl,
        basePrice: price,
        isVeg: true,
        createdBy: session.user.id,
        nutrition: { calories, protein, carbs, fat }
      }
    });

    await tx.branchProduct.create({
      data: {
        branchId: session.user.branchId as string,
        productId: product.id,
        price
      }
    });
  });

  revalidatePath("/admin/items");
  redirect("/admin/items");
}
