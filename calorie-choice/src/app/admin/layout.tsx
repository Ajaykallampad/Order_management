import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-200 p-6 flex flex-col">
        <div className="mb-8">
          <h1 className="text-2xl font-heading font-bold text-primary">Calorie Choice</h1>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mt-1">Admin Panel</p>
        </div>
        <nav className="space-y-2 flex-1">
          <Link href="/admin/queue" className="block">
            <Button variant="ghost" className="w-full justify-start text-left">Live Queue</Button>
          </Link>
          <Link href="/admin/menu" className="block">
            <Button variant="ghost" className="w-full justify-start text-left">Today&apos;s Menu</Button>
          </Link>
          <Link href="/admin/items" className="block">
            <Button variant="ghost" className="w-full justify-start text-left">Catalog</Button>
          </Link>
        </nav>
        <div className="mt-auto pt-6 border-t border-gray-100">
          <p className="text-sm text-gray-500 truncate mb-4">{session.user?.email}</p>
          {/* Sign Out logic could go here via a client component, or just a link to a signout route */}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
