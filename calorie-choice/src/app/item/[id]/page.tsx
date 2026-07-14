/* eslint-disable @next/next/no-img-element */
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";

export default async function PublicItemPage({ params }: { params: { id: string } }) {
  const item = await prisma.foodItem.findUnique({
    where: { id: params.id },
    include: { nutrition: true }
  });

  if (!item) return notFound();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-primary text-white p-6 text-center shadow-md">
        <h1 className="text-3xl font-heading font-bold">{item.name}</h1>
        <p className="opacity-90 mt-1">{item.shortDesc}</p>
      </div>

      <div className="flex-1 max-w-lg w-full mx-auto p-4 space-y-6">
        <div className="rounded-xl overflow-hidden shadow-lg border bg-white">
          <img src={item.imageUrl} alt={item.name} className="w-full h-64 object-cover" />
          <div className="p-6 text-center">
            <span className="text-3xl font-bold text-primary">₹{item.price.toString()}</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md border p-6 space-y-4">
          <h2 className="text-xl font-heading font-bold text-gray-800 border-b pb-2">Nutrition Facts</h2>
          {item.nutrition ? (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex flex-col bg-gray-50 p-3 rounded text-center">
                <span className="text-gray-500 font-medium mb-1">Calories</span>
                <span className="text-lg font-bold text-gray-900">{item.nutrition.calories} kcal</span>
              </div>
              <div className="flex flex-col bg-gray-50 p-3 rounded text-center">
                <span className="text-gray-500 font-medium mb-1">Protein</span>
                <span className="text-lg font-bold text-gray-900">{item.nutrition.protein}g</span>
              </div>
              <div className="flex flex-col bg-gray-50 p-3 rounded text-center">
                <span className="text-gray-500 font-medium mb-1">Carbs</span>
                <span className="text-lg font-bold text-gray-900">{item.nutrition.carbs}g</span>
              </div>
              <div className="flex flex-col bg-gray-50 p-3 rounded text-center">
                <span className="text-gray-500 font-medium mb-1">Fat</span>
                <span className="text-lg font-bold text-gray-900">{item.nutrition.fat}g</span>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">Nutrition information not available.</p>
          )}
        </div>
      </div>
    </div>
  );
}
