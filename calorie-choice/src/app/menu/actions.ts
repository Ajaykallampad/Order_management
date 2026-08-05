"use server";

import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { headers } from "next/headers";

const orderSchema = z.object({
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  remark: z.string().optional(),
  totalAmount: z.number().min(0),
  items: z.array(z.object({
    id: z.string().uuid(),
    quantity: z.number().int().min(1),
    price: z.number().min(0)
  })).min(1, "No items in order.")
});

// Simple in-memory rate limit (max 5 requests per minute per IP)
const rateLimitMap = new Map<string, { count: number, resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const limitData = rateLimitMap.get(ip);
  if (!limitData || now > limitData.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + 60000 });
    return true;
  }
  if (limitData.count >= 5) {
    return false;
  }
  limitData.count += 1;
  return true;
}

export async function submitOrder(rawData: any) {
  const ip = headers().get("x-forwarded-for") || "unknown";
  if (!checkRateLimit(ip)) {
    return { success: false, error: "Too many requests. Please wait a minute before placing another order." };
  }

  const parseResult = orderSchema.safeParse(rawData);
  if (!parseResult.success) {
    return { success: false, error: parseResult.error.issues[0].message || "Invalid order data." };
  }
  
  const { customerName, customerPhone, remark, items, totalAmount } = parseResult.data;

  try {
    // 1. Create or find customer
    let customer = null;
    if (customerPhone) {
      customer = await prisma.customer.findUnique({ where: { phone: customerPhone } });
      if (!customer) {
        customer = await prisma.customer.create({
          data: { name: customerName, phone: customerPhone }
        });
      } else if (!customer.name && customerName) {
        customer = await prisma.customer.update({
          where: { id: customer.id },
          data: { name: customerName }
        });
      }
    }

    // 2. Generate daily queue position
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // 3. Create the order and decrement stock in a transaction
    const order = await prisma.$transaction(async (tx) => {
      // Get branch ID from first item
      const firstBp = await tx.branchProduct.findUnique({ where: { id: items[0].id } });
      if (!firstBp) throw new Error("Branch product not found.");
      
      const branchId = firstBp.branchId;

      const todaysOrders = await tx.order.count({
        where: { branchId, createdAt: { gte: today } }
      });
      const queuePosition = todaysOrders + 1;

      // Verify and decrement stock efficiently
      const itemIds = items.map(i => i.id);
      const branchProducts = await tx.branchProduct.findMany({
        where: { id: { in: itemIds } }
      });
      const bpMap = new Map(branchProducts.map(bp => [bp.id, bp]));

      // Verify all items first
      for (const item of items) {
        const bp = bpMap.get(item.id);
        if (!bp) {
          throw new Error(`Item not found: ${item.id}`);
        }
        if (bp.stockQty !== null && bp.stockQty < item.quantity) {
          throw new Error(`Insufficient stock for item: ${item.id}`);
        }
      }

      // Decrement stock
      for (const item of items) {
        const bp = bpMap.get(item.id)!;
        if (bp.stockQty !== null) {
          await tx.branchProduct.update({
            where: { id: bp.id },
            data: {
              stockQty: bp.stockQty - item.quantity,
            }
          });
        }
      }

      // Create Order
      const newOrder = await tx.order.create({
        data: {
          branchId,
          queuePosition,
          customerId: customer?.id || null,
          customerName: customerName || null,
          customerPhone: customerPhone || null,
          remark,
          totalAmount,
          items: {
            create: items.map(item => ({
              branchProductId: item.id,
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
    
    return { success: true, orderId: order.id, queuePosition: order.queuePosition };

  } catch (error: unknown) {
    console.error("Order submission failed:", error);
    return { success: false, error: (error as Error).message };
  }
}
