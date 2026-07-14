"use server";

import prisma from "@/lib/prisma";

export async function updateOrderStatus(orderId: string, status: "PENDING" | "PREPARING" | "DELIVERED") {
  await prisma.order.update({
    where: { id: orderId },
    data: { 
      status,
      deliveredAt: status === "DELIVERED" ? new Date() : null
    }
  });
  return { success: true };
}
