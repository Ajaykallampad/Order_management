import prisma from "@/lib/prisma";
import MenuEditor from "./menu-editor";

export default async function AdminMenuPage() {
  const items = await prisma.foodItem.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' }
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dailyMenu = await prisma.dailyMenu.findFirst({
    where: { date: today },
    include: { items: true }
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-heading font-bold">Publish Today&apos;s Menu</h2>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow border">
        <MenuEditor allItems={items} existingMenu={dailyMenu?.items || []} />
      </div>
    </div>
  );
}
