import prisma from "@/lib/db";
import MenuClient from "./menu-client";
import { unstable_cache } from "next/cache";

const getDailyMenus = unstable_cache(
  async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return await prisma.dailyMenu.findMany({
      where: { date: today, isActive: true },
      include: {
        branchProduct: {
          include: {
            product: true
          }
        }
      }
    });
  },
  ["public-daily-menus"],
  { revalidate: 60, tags: ["daily-menus"] } // revalidate every 60 seconds
);

export default async function PublicMenuPage() {
  const dailyMenus = await getDailyMenus();

  const availableItems = dailyMenus.map(dm => {
    const p = dm.branchProduct.product;
    const nutrition: any = p.nutrition || {};
    return {
      id: dm.branchProductId, // Use branchProduct ID for the cart
      name: p.name,
      shortDesc: p.description || "",
      price: Number(dm.branchProduct.price),
      imageUrl: p.imageUrl || "/placeholder.jpg",
      stockQty: dm.branchProduct.stockQty ?? 999,
      calories: nutrition.calories || 0,
      protein: nutrition.protein || 0
    };
  });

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
