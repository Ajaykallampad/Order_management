import prisma from "@/lib/prisma";
import MenuClient from "./menu-client";

export default async function PublicMenuPage() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dailyMenu = await prisma.dailyMenu.findFirst({
    where: { date: today },
    include: {
      items: {
        include: {
          foodItem: {
            include: { nutrition: true }
          }
        }
      }
    }
  });

  const availableItems = dailyMenu?.items.map(mi => ({
    id: mi.foodItem.id,
    name: mi.foodItem.name,
    shortDesc: mi.foodItem.shortDesc,
    price: Number(mi.foodItem.price),
    imageUrl: mi.foodItem.imageUrl,
    stockQty: mi.stockQty,
    calories: mi.foodItem.nutrition?.calories || 0,
    protein: mi.foodItem.nutrition?.protein || 0
  })) || [];

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold text-primary">Calorie Choice</h1>
            <p className="text-xs text-secondary font-medium tracking-wide">Healthy, Tasty, Trusted</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        <MenuClient initialItems={availableItems} />
      </main>
    </div>
  );
}
