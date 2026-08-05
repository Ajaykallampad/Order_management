import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { withBranchScope } from "@/lib/db-helpers";
import Image from "next/image";

export default async function AdminItemsPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !session.user.branchId) {
    redirect("/login");
  }

  const items = await withBranchScope(session, async (prisma) => {
    return prisma.branchProduct.findMany({
      where: { branchId: session.user.branchId },
      include: { product: true },
      orderBy: { createdAt: 'desc' }
    });
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-heading font-bold">Catalog Items</h2>
        <Link href="/admin/items/new">
          <Button>Create New Item</Button>
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow border overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 border-b text-gray-500 uppercase">
            <tr>
              <th className="px-6 py-3 font-medium">Item</th>
              <th className="px-6 py-3 font-medium">Category</th>
              <th className="px-6 py-3 font-medium">Price</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No items found. Create one to get started.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 flex items-center gap-3">
                    {item.product.imageUrl && (
                      <Image src={item.product.imageUrl} alt={item.product.name} width={40} height={40} className="rounded-md object-cover" />
                    )}
                    <div>
                      <div className="font-medium text-gray-900">{item.product.name}</div>
                      <div className="text-xs text-gray-500 truncate max-w-[200px]">{item.product.description}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {item.product.category || "Uncategorized"}
                  </td>
                  <td className="px-6 py-4 font-medium">
                    ₹{item.price.toString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${item.product.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {item.product.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    <Link href={`/admin/items/${item.id}/edit`} className="text-primary hover:text-primary/80">
                      Edit
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
