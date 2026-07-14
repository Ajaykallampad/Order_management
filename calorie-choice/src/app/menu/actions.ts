"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function submitOrder(data: {
  customerName: string;
  customerPhone: string;
  remark: string;
  items: { id: string; quantity: number; price: number }[];
  totalAmount: number;
}) {
  const { customerName, customerPhone, remark, items, totalAmount } = data;

  try {
    // 1. Create or find customer
    let customer = await prisma.customer.findUnique({ where: { phone: customerPhone } });
    if (!customer) {
      customer = await prisma.customer.create({
        data: { name: customerName, phone: customerPhone }
      });
    } else if (!customer.name && customerName) {
      await prisma.customer.update({
        where: { id: customer.id },
        data: { name: customerName }
      });
    }

    // 2. Generate daily token number (e.g., CC-001)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todaysOrders = await prisma.order.count({
      where: { createdAt: { gte: today } }
    });
    
    const tokenNumber = `CC-${(todaysOrders + 1).toString().padStart(3, '0')}`;

    // 3. Create the order and decrement stock in a transaction
    const order = await prisma.$transaction(async (tx) => {
      // Find today's menu to decrement stock
      const dailyMenu = await tx.dailyMenu.findFirst({
        where: { date: today }
      });

      if (!dailyMenu) throw new Error("No menu published for today.");

      // Verify and decrement stock
      for (const item of items) {
        const stockRecord = await tx.menuStock.findUnique({
          where: {
            dailyMenuId_foodItemId: {
              dailyMenuId: dailyMenu.id,
              foodItemId: item.id
            }
          }
        });

        if (!stockRecord || stockRecord.stockQty < item.quantity) {
          throw new Error(`Insufficient stock for item ID: ${item.id}`);
        }

        await tx.menuStock.update({
          where: { id: stockRecord.id },
          data: {
            stockQty: stockRecord.stockQty - item.quantity,
            soldQty: stockRecord.soldQty + item.quantity
          }
        });
      }

      // Create Order
      const newOrder = await tx.order.create({
        data: {
          tokenNumber,
          customerId: customer.id,
          remark,
          totalAmount,
          items: {
            create: items.map(item => ({
              foodItemId: item.id,
              quantity: item.quantity,
              priceAtOrder: item.price
            }))
          }
        }
      });

      return newOrder;
    });

    revalidatePath("/menu");
    revalidatePath("/admin/queue");
    
    return { success: true, orderId: order.id, tokenNumber: order.tokenNumber };

  } catch (error: unknown) {
    console.error("Order submission failed:", error);
    return { success: false, error: (error as Error).message };
  }
}
