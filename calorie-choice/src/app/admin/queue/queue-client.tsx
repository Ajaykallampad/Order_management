"use client";

import { useEffect, useState, useRef } from "react";
import { updateOrderStatus } from "./actions";
import { Button } from "@/components/ui/button";

type Order = {
  id: string;
  tokenNumber: string;
  status: "PENDING" | "PREPARING" | "DELIVERED";
  remark: string | null;
  totalAmount: number;
  createdAt: string;
  customer: { name: string | null; phone: string };
  items: { quantity: number; foodItem: { name: string } }[];
};

export default function QueueClient() {
  const [orders, setOrders] = useState<Order[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previousOrderIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Simple ping sound for new orders
    audioRef.current = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");
    
    const fetchOrders = async () => {
      try {
        const res = await fetch("/api/orders");
        if (res.ok) {
          const data: Order[] = await res.json();
          setOrders(data);
          
          // Check for new orders
          const currentIds = new Set(data.map(o => o.id));
          const hasNew = data.some(o => !previousOrderIds.current.has(o.id));
          if (hasNew && previousOrderIds.current.size > 0) {
            audioRef.current?.play().catch(e => console.error("Audio play failed:", e));
          }
          previousOrderIds.current = currentIds;
        }
      } catch (err) {
        console.error("Failed to fetch orders", err);
      }
    };

    fetchOrders();
    const interval = setInterval(fetchOrders, 5000); // poll every 5s for MVP
    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = async (id: string, newStatus: "PREPARING" | "DELIVERED") => {
    // optimistic update
    setOrders(prev => prev.filter(o => {
      if (o.id === id) {
        if (newStatus === "DELIVERED") return false; // remove from queue
        return true;
      }
      return true;
    }).map(o => o.id === id ? { ...o, status: newStatus } : o));

    await updateOrderStatus(id, newStatus);
  };

  const pendingOrders = orders.filter(o => o.status === "PENDING");
  const preparingOrders = orders.filter(o => o.status === "PREPARING");

  const OrderCard = ({ order }: { order: Order }) => (
    <div className="bg-white border rounded-lg shadow-sm p-4 space-y-4">
      <div className="flex justify-between items-start">
        <div>
          <span className="text-2xl font-bold font-heading text-primary">{order.tokenNumber}</span>
          <p className="text-xs text-gray-500 mt-1">
            {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            {" • "}
            {order.customer.name || order.customer.phone}
          </p>
        </div>
        <div className="text-right font-semibold">
          ₹{order.totalAmount}
        </div>
      </div>
      
      <div className="bg-gray-50 p-3 rounded-md text-sm border space-y-1">
        {order.items.map((item, idx) => (
          <div key={idx} className="flex justify-between">
            <span>{item.quantity}x {item.foodItem.name}</span>
          </div>
        ))}
        {order.remark && (
          <div className="mt-2 pt-2 border-t border-gray-200 text-amber-700 font-medium italic">
            Note: {order.remark}
          </div>
        )}
      </div>

      <div className="flex gap-2">
        {order.status === "PENDING" && (
          <Button className="flex-1 bg-amber-500 hover:bg-amber-600 text-white" onClick={() => handleStatusChange(order.id, "PREPARING")}>
            Start Preparing
          </Button>
        )}
        {(order.status === "PENDING" || order.status === "PREPARING") && (
          <Button className="flex-1 bg-green-600 hover:bg-green-700 text-white" onClick={() => handleStatusChange(order.id, "DELIVERED")}>
            Mark Delivered
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
      {/* Pending Column */}
      <div className="bg-gray-100 rounded-lg p-4 flex flex-col h-full">
        <h3 className="font-semibold text-gray-700 mb-4 flex justify-between">
          <span>PENDING</span>
          <span className="bg-gray-200 text-gray-700 py-0.5 px-2 rounded-full text-xs">{pendingOrders.length}</span>
        </h3>
        <div className="space-y-4 overflow-y-auto flex-1 pr-2">
          {pendingOrders.map(o => <OrderCard key={o.id} order={o} />)}
          {pendingOrders.length === 0 && (
            <div className="text-center text-gray-400 py-10 border-2 border-dashed border-gray-300 rounded-lg">
              No pending orders
            </div>
          )}
        </div>
      </div>

      {/* Preparing Column */}
      <div className="bg-gray-100 rounded-lg p-4 flex flex-col h-full">
        <h3 className="font-semibold text-gray-700 mb-4 flex justify-between">
          <span>PREPARING</span>
          <span className="bg-gray-200 text-gray-700 py-0.5 px-2 rounded-full text-xs">{preparingOrders.length}</span>
        </h3>
        <div className="space-y-4 overflow-y-auto flex-1 pr-2">
          {preparingOrders.map(o => <OrderCard key={o.id} order={o} />)}
          {preparingOrders.length === 0 && (
            <div className="text-center text-gray-400 py-10 border-2 border-dashed border-gray-300 rounded-lg">
              No orders preparing
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
