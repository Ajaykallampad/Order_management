import { ReactNode } from "react"
import Link from "next/link"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { UtensilsCrossed, LogOut, Calendar, ListOrdered, Settings } from "lucide-react"

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions)

  return (
    <div className="flex min-h-screen bg-slate-50/50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex-shrink-0 hidden md:flex md:flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <UtensilsCrossed className="w-6 h-6 text-emerald-500" />
            Calorie Choice
          </h1>
          <p className="text-xs text-emerald-400 mt-1 uppercase tracking-wider font-semibold">Branch Panel</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <Link href="/admin/queue" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <ListOrdered className="w-5 h-5" />
            Order Queue
          </Link>
          <Link href="/admin/menu" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <Calendar className="w-5 h-5" />
            Daily Menu
          </Link>
          <Link href="/admin/settings" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <Settings className="w-5 h-5" />
            Settings
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="px-3 mb-2">
            <p className="text-xs text-slate-500">Logged in as</p>
            <p className="text-sm font-medium text-white truncate">{session?.user?.email}</p>
          </div>
          <Link href="/api/auth/signout" className="flex items-center gap-3 px-3 py-2 text-rose-400 rounded-lg hover:bg-slate-800 transition-colors">
            <LogOut className="w-5 h-5" />
            Sign Out
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 md:hidden">
          <h1 className="text-lg font-bold flex items-center gap-2 text-slate-800">
            <UtensilsCrossed className="w-5 h-5 text-emerald-600" />
            Calorie Choice
          </h1>
        </header>

        <div className="flex-1 p-8 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
