"use server";

import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function publishDailyMenu(items: { branchProductId: string, stockQty: number }[]) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !session.user.branchId) {
    throw new Error("Unauthorized");
  }

  // get today's date (start of day)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const branchId = session.user.branchId;

  await prisma.$transaction(async (tx) => {
    // 1. Mark all existing daily menus for today as inactive
    await tx.dailyMenu.updateMany({
      where: { date: today, branchId },
      data: { isActive: false }
    });

    // 2. Upsert DailyMenu entries and update stock
    for (const item of items) {
      // Find existing
      const existing = await tx.dailyMenu.findFirst({
        where: { date: today, branchId, branchProductId: item.branchProductId }
      });

      if (existing) {
        await tx.dailyMenu.update({
          where: { id: existing.id },
          data: { isActive: true }
        });
      } else {
        await tx.dailyMenu.create({
          data: {
            date: today,
            branchId,
            branchProductId: item.branchProductId,
            isActive: true
          }
        });
      }

      // Update BranchProduct stock
      await tx.branchProduct.update({
        where: { id: item.branchProductId },
        data: { stockQty: item.stockQty }
      });
    }
  });

  revalidatePath("/admin/menu");
  revalidatePath("/menu");
  return { success: true };
}
