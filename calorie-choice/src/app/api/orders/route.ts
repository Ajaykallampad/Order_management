import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const orders = await prisma.order.findMany({
    where: {
      status: { in: ["PENDING", "PREPARING"] }
    },
    include: {
      customer: true,
      items: {
        include: { foodItem: true }
      }
    },
    orderBy: { createdAt: "asc" }
  });

  return NextResponse.json(orders);
}
