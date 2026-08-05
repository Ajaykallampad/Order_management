/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitOrder } from "./actions";
import { useRouter } from "next/navigation";

type MenuItem = {
  id: string;
  name: string;
  shortDesc: string;
  price: number;
  imageUrl: string;
  stockQty: number;
  calories: number;
  protein: number;
};

export default function MenuClient({ initialItems }: { initialItems: MenuItem[] }) {
  const { items, addItem, updateQuantity, getTotal, remark, setRemark, clearCart } = useCartStore();
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const total = getTotal();
  const totalItems = items.reduce((acc, i) => acc + i.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setLoading(true);

    const res = await submitOrder({
      customerName,
      customerPhone,
      remark,
      items: items.map(i => ({ id: i.id, quantity: i.quantity, price: i.price })),
      totalAmount: total
    });

    setLoading(false);
    if (res.success) {
      clearCart();
      router.push(`/order/${res.orderId}?token=${res.queuePosition}`);
    } else {
      alert("Order failed: " + res.error);
    }
  };

  if (checkoutMode) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
        <Button variant="ghost" onClick={() => setCheckoutMode(false)} className="mb-4">
          &larr; Back to Menu
        </Button>
        <div className="bg-white p-6 rounded-2xl shadow-sm border space-y-6">
          <h2 className="text-2xl font-bold font-heading">Checkout</h2>
          
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-700">Order Summary</h3>
            {items.map(item => (
              <div key={item.id} className="flex justify-between items-center text-sm">
                <span>{item.quantity}x {item.name}</span>
                <span className="font-medium">₹{item.price * item.quantity}</span>
              </div>
            ))}
            <div className="flex justify-between items-center font-bold text-lg pt-4 border-t">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </div>

          <form onSubmit={handleCheckout} className="space-y-4 pt-4 border-t">
            <div className="space-y-2">
              <Label htmlFor="name">Name (Optional)</Label>
              <Input id="name" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Your Name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" required type="tel" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="10-digit mobile number" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="remark">Chef Note (Optional)</Label>
              <Input id="remark" value={remark} onChange={e => setRemark(e.target.value)} placeholder="e.g. Less spicy, no onion" />
            </div>
            <Button type="submit" className="w-full h-12 text-lg rounded-xl mt-4" disabled={loading}>
              {loading ? "Placing Order..." : `Place Order • ₹${total}`}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {initialItems.map((item) => {
          const cartItem = items.find(i => i.id === item.id);
          const qty = cartItem ? cartItem.quantity : 0;
          const isOutOfStock = item.stockQty <= 0;

          return (
            <div key={item.id} className={`bg-white rounded-2xl shadow-sm border overflow-hidden flex ${isOutOfStock ? 'opacity-60' : ''}`}>
              <img src={item.imageUrl} alt={item.name} className="w-1/3 object-cover" />
              <div className="p-4 w-2/3 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-lg font-heading text-gray-900 leading-tight">{item.name}</h3>
                    <span className="font-semibold text-primary">₹{item.price}</span>
                  </div>
                  
                  {/* Inline Description & Nutrition (Short Note) */}
                  <div className="mt-1 space-y-1">
                    <p className="text-xs text-gray-500 line-clamp-2">{item.shortDesc}</p>
                    <div className="flex gap-2 text-[10px] font-medium text-secondary">
                      <span className="bg-green-50 px-1.5 py-0.5 rounded">{item.calories} kcal</span>
                      <span className="bg-green-50 px-1.5 py-0.5 rounded">{item.protein}g P</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex justify-end">
                  {isOutOfStock ? (
                    <span className="text-sm font-semibold text-red-500 bg-red-50 px-3 py-1 rounded-full">Sold Out</span>
                  ) : qty > 0 ? (
                    <div className="flex items-center gap-3 bg-gray-100 rounded-full px-2 py-1">
                      <button onClick={() => updateQuantity(item.id, qty - 1)} className="w-8 h-8 flex items-center justify-center font-bold text-lg rounded-full bg-white shadow-sm text-primary">-</button>
                      <span className="font-semibold w-4 text-center">{qty}</span>
                      <button onClick={() => { if (qty < item.stockQty) updateQuantity(item.id, qty + 1) }} className="w-8 h-8 flex items-center justify-center font-bold text-lg rounded-full bg-white shadow-sm text-primary">+</button>
                    </div>
                  ) : (
                    <Button size="sm" className="rounded-full px-6" onClick={() => addItem({ id: item.id, name: item.name, price: item.price })}>
                      Add
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {initialItems.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">
            No items available on the menu today.
          </div>
        )}
      </div>

      {/* Persistent Bottom Cart */}
      {totalItems > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-gray-500">{totalItems} item{totalItems > 1 ? 's' : ''}</span>
              <span className="font-bold text-lg text-gray-900">₹{total}</span>
            </div>
            <Button size="lg" className="rounded-xl px-8 shadow-md" onClick={() => setCheckoutMode(true)}>
              View Cart &rarr;
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
