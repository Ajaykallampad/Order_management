"use client";

import { useEffect, useState, useRef } from "react";
import { updateOrderStatus } from "./actions";
import { Button } from "@/components/ui/button";
import { createClient } from '@supabase/supabase-js'
import { PopulatedOrder } from "./page";
import { useRouter } from "next/navigation";

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function QueueClient({ initialOrders, branchId }: { initialOrders: PopulatedOrder[], branchId: string }) {
  const [orders, setOrders] = useState<PopulatedOrder[]>(initialOrders);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Sync state with RSC props if they change (e.g. from server action revalidatePath)
    setOrders(initialOrders);
  }, [initialOrders]);

  useEffect(() => {
    // Simple ping sound for new orders
    audioRef.current = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");
    
    // Subscribe to realtime changes on the Order table, filtered by this branchId
    const channel = supabase
      .channel(`orders_branch_${branchId}`)
      .on(
        'postgres_changes',
        {
          event: '*', // Listen to INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'Order',
          filter: `branchId=eq.${branchId}`
        },
        (payload) => {
          console.log('Realtime Order Event:', payload);
          // Play sound on new INSERT
          if (payload.eventType === 'INSERT') {
            audioRef.current?.play().catch(e => console.error("Audio play failed:", e));
          }
          // Always trigger a Next.js server refresh to fetch the fully populated order (with relations)
          // Since we use RSC, this is the safest way to get the nested items/products data without complex client-side joins.
          router.refresh();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [branchId, router]);

  const handleStatusChange = async (id: string, newStatus: "PREPARING" | "READY" | "COMPLETED") => {
    // Optimistic UI update
    setOrders(prev => prev.filter(o => {
      if (o.id === id) {
        if (newStatus === "COMPLETED") return false; // remove from active queue
        return true;
      }
      return true;
    }).map(o => o.id === id ? { ...o, status: newStatus } : o) as PopulatedOrder[]);

    try {
      await updateOrderStatus(id, newStatus);
    } catch (error) {
      console.error("Failed to update status:", error);
      // Revert on failure by refreshing
      router.refresh();
    }
  };

  const pendingOrders = orders.filter(o => o.status === "PENDING");
  const preparingOrders = orders.filter(o => o.status === "PREPARING");
  const readyOrders = orders.filter(o => o.status === "READY");

  const OrderCard = ({ order }: { order: PopulatedOrder }) => (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-4 space-y-4">
      <div className="flex justify-between items-start">
        <div>
          <span className="text-xl font-bold font-mono text-slate-900">
            #{order.id.slice(0,6).toUpperCase()}
          </span>
          <p className="text-xs text-slate-500 mt-1">
            {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            {" • "}
            {order.customerName || order.customerPhone || "Walk-in"}
          </p>
        </div>
        <div className="text-right font-semibold text-slate-900 bg-slate-100 px-3 py-1 rounded-full text-sm">
          ₹{order.totalAmount.toString()}
        </div>
      </div>
      
      <div className="bg-slate-50 p-3 rounded-md text-sm border border-slate-100 space-y-2">
        {order.items.map((item, idx) => (
          <div key={idx} className="flex justify-between font-medium text-slate-700">
            <span><span className="text-emerald-600 mr-2">{item.quantity}x</span> {item.branchProduct.product.name}</span>
          </div>
        ))}
        {order.remark && (
          <div className="mt-3 pt-3 border-t border-slate-200 text-amber-700 font-medium italic text-xs">
            Note: {order.remark}
          </div>
        )}
      </div>

      <div className="flex gap-2 pt-2">
        {order.status === "PENDING" && (
          <Button className="flex-1 bg-amber-500 hover:bg-amber-600 text-white" onClick={() => handleStatusChange(order.id, "PREPARING")}>
            Start Prep
          </Button>
        )}
        {order.status === "PREPARING" && (
          <Button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white" onClick={() => handleStatusChange(order.id, "READY")}>
            Mark Ready
          </Button>
        )}
        {order.status === "READY" && (
          <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => handleStatusChange(order.id, "COMPLETED")}>
            Complete
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full pb-10">
      {/* Pending Column */}
      <div className="bg-slate-50 rounded-xl p-4 flex flex-col h-full border border-slate-200">
        <h3 className="font-semibold text-slate-700 mb-4 flex justify-between items-center">
          <span className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
            PENDING
          </span>
          <span className="bg-white border border-slate-200 text-slate-700 py-1 px-3 rounded-full text-xs font-bold shadow-sm">{pendingOrders.length}</span>
        </h3>
        <div className="space-y-4 overflow-y-auto flex-1 pr-1 custom-scrollbar">
          {pendingOrders.map(o => <OrderCard key={o.id} order={o} />)}
          {pendingOrders.length === 0 && (
            <div className="text-center text-slate-400 py-10 border-2 border-dashed border-slate-200 rounded-lg bg-white/50">
              No pending orders
            </div>
          )}
        </div>
      </div>

      {/* Preparing Column */}
      <div className="bg-slate-50 rounded-xl p-4 flex flex-col h-full border border-slate-200">
        <h3 className="font-semibold text-slate-700 mb-4 flex justify-between items-center">
          <span className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
            PREPARING
          </span>
          <span className="bg-white border border-slate-200 text-slate-700 py-1 px-3 rounded-full text-xs font-bold shadow-sm">{preparingOrders.length}</span>
        </h3>
        <div className="space-y-4 overflow-y-auto flex-1 pr-1 custom-scrollbar">
          {preparingOrders.map(o => <OrderCard key={o.id} order={o} />)}
          {preparingOrders.length === 0 && (
            <div className="text-center text-slate-400 py-10 border-2 border-dashed border-slate-200 rounded-lg bg-white/50">
              No orders preparing
            </div>
          )}
        </div>
      </div>

      {/* Ready Column */}
      <div className="bg-slate-50 rounded-xl p-4 flex flex-col h-full border border-slate-200">
        <h3 className="font-semibold text-slate-700 mb-4 flex justify-between items-center">
          <span className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            READY
          </span>
          <span className="bg-white border border-slate-200 text-slate-700 py-1 px-3 rounded-full text-xs font-bold shadow-sm">{readyOrders.length}</span>
        </h3>
        <div className="space-y-4 overflow-y-auto flex-1 pr-1 custom-scrollbar">
          {readyOrders.map(o => <OrderCard key={o.id} order={o} />)}
          {readyOrders.length === 0 && (
            <div className="text-center text-slate-400 py-10 border-2 border-dashed border-slate-200 rounded-lg bg-white/50">
              No orders ready
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
