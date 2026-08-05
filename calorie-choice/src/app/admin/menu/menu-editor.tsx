"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { publishDailyMenu } from "./actions";

type FoodItem = { id: string; name: string };
type MenuStock = { branchProductId: string; stockQty: number };

export default function MenuEditor({ allItems, existingMenu }: { allItems: FoodItem[], existingMenu: MenuStock[] }) {
  const [stocks, setStocks] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    existingMenu.forEach(m => { initial[m.branchProductId] = m.stockQty; });
    return initial;
  });
  const [loading, setLoading] = useState(false);

  const handleStockChange = (id: string, qty: string) => {
    const val = parseInt(qty);
    if (isNaN(val) || val < 0) return;
    setStocks(prev => ({ ...prev, [id]: val }));
  };

  const handlePublish = async () => {
    setLoading(true);
    const payload = Object.entries(stocks)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({ branchProductId: id, stockQty: qty }));

    await publishDailyMenu(payload);
    setLoading(false);
    alert("Menu published successfully!");
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-gray-500">Set the stock quantity for each item. Items with 0 stock will not appear on the customer menu.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {allItems.map(item => (
          <div key={item.id} className="border p-4 rounded flex items-center justify-between">
            <div className="font-medium truncate pr-4">{item.name}</div>
            <div className="w-24">
              <Input 
                type="number" 
                min="0" 
                value={stocks[item.id] || 0} 
                onChange={(e) => handleStockChange(item.id, e.target.value)} 
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-4 border-t">
        <Button onClick={handlePublish} disabled={loading} size="lg">
          {loading ? "Publishing..." : "Publish Today's Menu"}
        </Button>
      </div>
    </div>
  );
}
