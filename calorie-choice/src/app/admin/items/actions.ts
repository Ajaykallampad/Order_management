"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createItem(formData: FormData) {
  const name = formData.get("name") as string;
  const shortDesc = formData.get("shortDesc") as string;
  const price = parseFloat(formData.get("price") as string);
  const categoryName = formData.get("category") as string;
  const imageUrl = formData.get("imageUrl") as string || "https://placehold.co/400x300/4A148C/FFFFFF?text=Food"; // placeholder
  
  const calories = parseFloat(formData.get("calories") as string);
  const protein = parseFloat(formData.get("protein") as string);
  const carbs = parseFloat(formData.get("carbs") as string);
  const fat = parseFloat(formData.get("fat") as string);

  // Find or create category
  let category = await prisma.category.findFirst({ where: { name: categoryName } });
  if (!category) {
    category = await prisma.category.create({ data: { name: categoryName } });
  }

  // Create FoodItem and NutritionInfo
  await prisma.foodItem.create({
    data: {
      name,
      shortDesc,
      price,
      imageUrl,
      categoryId: category.id,
      nutrition: {
        create: {
          calories,
          protein,
          carbs,
          fat,
        }
      }
    }
  });

  revalidatePath("/admin/items");
  redirect("/admin/items");
}
