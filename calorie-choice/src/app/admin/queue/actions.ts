"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { withBranchScope } from "@/lib/db-helpers";
import { OrderStatus } from "@prisma/client";

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const session = await getServerSession(authOptions);
  
  if (!session || !["BRANCH_ADMIN", "BRANCH_STAFF"].includes(session.user.role)) {
    throw new Error("Unauthorized");
  }

  await withBranchScope(session, async (prisma) => {
    await prisma.order.update({
      where: { id: orderId },
      data: { 
        status,
        deliveredAt: status === "COMPLETED" ? new Date() : null
      }
    });
  });

  revalidatePath("/admin/queue");
  return { success: true };
}
