"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function publishDailyMenu(items: { foodItemId: string, stockQty: number }[]) {
  // get today's date (start of day)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // find or create DailyMenu
  let dailyMenu = await prisma.dailyMenu.findFirst({
    where: { date: today }
  });

  if (!dailyMenu) {
    dailyMenu = await prisma.dailyMenu.create({
      data: { date: today }
    });
  }

  // UPSERT the stocks for the menu
  for (const item of items) {
    const existing = await prisma.menuStock.findUnique({
      where: {
        dailyMenuId_foodItemId: {
          dailyMenuId: dailyMenu.id,
          foodItemId: item.foodItemId,
        }
      }
    });

    if (existing) {
      await prisma.menuStock.update({
        where: { id: existing.id },
        data: { stockQty: item.stockQty }
      });
    } else {
      await prisma.menuStock.create({
        data: {
          dailyMenuId: dailyMenu.id,
          foodItemId: item.foodItemId,
          stockQty: item.stockQty
        }
      });
    }
  }

  revalidatePath("/admin/menu");
  revalidatePath("/menu");
  return { success: true };
}
