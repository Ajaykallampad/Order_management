import prisma from "@/lib/db";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import InvoiceDownloadButton from "./invoice-btn";

export default async function OrderSuccessPage({ params }: { params: { orderId: string } }) {
  const order = await prisma.order.findUnique({
    where: { id: params.orderId },
    include: {
      customer: true,
      items: {
        include: { branchProduct: { include: { product: true } } }
      }
    }
  });

  if (!order) return notFound();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border p-8 text-center space-y-6">
        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        
        <div>
          <h1 className="text-2xl font-bold font-heading text-gray-900 mb-2">Order Confirmed!</h1>
          <p className="text-gray-500">Your order has been sent to the kitchen.</p>
        </div>

        <div className="bg-gray-50 rounded-xl p-6 border border-dashed border-gray-300">
          <p className="text-sm font-medium text-gray-500 mb-1">QUEUE NUMBER</p>
          <div className="text-5xl font-bold font-heading text-primary">{order.queuePosition || "Wait"}</div>
        </div>

        <div className="text-left space-y-3 bg-gray-50 p-4 rounded-xl text-sm">
          <h3 className="font-bold text-gray-700 border-b pb-2">Order Details</h3>
          {order.items.map(item => (
            <div key={item.id} className="flex justify-between">
              <span>{item.quantity}x {item.branchProduct.product.name}</span>
              <span>₹{item.priceAtOrder.toString()}</span>
            </div>
          ))}
          <div className="flex justify-between font-bold pt-2 border-t text-base">
            <span>Total</span>
            <span>₹{order.totalAmount.toString()}</span>
          </div>
        </div>

        <div className="space-y-3 pt-4">
          {/* We will implement the invoice download button which calls the PDF API */}
          <InvoiceDownloadButton orderId={order.id} />
          
          <Link href="/menu" className="block">
            <Button variant="outline" className="w-full">Return to Menu</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
