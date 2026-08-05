"use client"

import { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Building2, LayoutDashboard, Users, UtensilsCrossed, LogOut, FileText, Leaf } from "lucide-react"

export default function SuperAdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  const navItems = [
    { name: "Dashboard", href: "/super-admin", icon: LayoutDashboard },
    { name: "Branches", href: "/super-admin/branches", icon: Building2 },
    { name: "Branch Admins", href: "/super-admin/admins", icon: Users },
    { name: "Categories", href: "/super-admin/categories", icon: UtensilsCrossed },
    { name: "Global Menu", href: "/super-admin/products", icon: FileText },
  ]

  return (
    <div className="flex h-screen bg-background flex-col md:flex-row overflow-hidden">
      {/* Sidebar (Desktop/Tablet) */}
      <aside className="bg-primary text-slate-300 flex-shrink-0 hidden md:flex md:flex-col transition-all duration-300 md:w-20 lg:w-64 border-r border-primary/20">
        <div className="p-4 lg:p-6 h-16 flex items-center justify-center lg:justify-start">
          <div className="flex items-center gap-2">
            <Leaf className="w-8 h-8 text-accent flex-shrink-0" />
            <h1 className="text-xl font-bold font-heading text-white hidden lg:block leading-tight">
              Calorie Choice
              <span className="block text-[10px] text-accent uppercase tracking-wider font-sans">Global Admin</span>
            </h1>
          </div>
        </div>
        
        <nav className="flex-1 px-3 py-6 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/super-admin" && pathname.startsWith(item.href))
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors min-h-[44px] focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive 
                    ? "bg-white/10 text-white border-l-4 border-accent -ml-[4px] pl-[15px]" // Adjust padding to account for border
                    : "hover:bg-white/5 hover:text-white"
                }`}
                title={item.name}
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-accent" : ""}`} />
                <span className="hidden lg:block font-medium">{item.name}</span>
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <Link 
            href="/api/auth/signout" 
            className="flex items-center gap-3 px-3 py-3 text-rose-400 rounded-lg hover:bg-white/5 hover:text-rose-300 transition-colors min-h-[44px] focus-visible:ring-2 focus-visible:ring-accent"
            title="Sign Out"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            <span className="hidden lg:block font-medium">Sign Out</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Top Header (hidden when bottom bar is active, but kept for logo) */}
      <header className="bg-primary h-16 flex items-center px-4 md:hidden flex-shrink-0">
        <div className="flex items-center gap-2">
          <Leaf className="w-6 h-6 text-accent" />
          <h1 className="text-lg font-bold font-heading text-white">
            Calorie Choice
          </h1>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-auto bg-background pb-16 md:pb-0">
        <div className="flex-1 p-4 md:p-8 w-full max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* Bottom Tab Bar (Mobile Only) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-primary border-t border-white/10 flex justify-around items-center h-16 px-2 z-50">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/super-admin" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center justify-center w-full h-full min-h-[44px] focus-visible:ring-2 focus-visible:ring-accent ${
                isActive ? "text-accent" : "text-slate-400 hover:text-slate-300"
              }`}
            >
              <item.icon className="w-5 h-5 mb-1" />
              <span className="text-[10px] font-medium">{item.name.replace('Branch ', '')}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
