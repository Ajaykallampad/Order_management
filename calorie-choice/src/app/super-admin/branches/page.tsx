import prisma from "@/lib/db"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Building2, Plus, MapPin, ChevronRight } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Helper component for the branch card
function BranchCard({ branch, index }: { branch: any, index: number }) {
  return (
    <Link key={branch.id} href={`/super-admin/branches/${branch.id}`} className="block outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xl">
      <Card 
        className="relative overflow-hidden rounded-xl border border-primary/10 shadow-md hover:shadow-[0_8px_30px_rgb(36,0,84,0.12)] hover:border-primary/30 transition-all duration-300 hover:-translate-y-1.5 bg-card group cursor-pointer flex flex-col h-full"
        style={{ animationDelay: `${index * 40}ms`, animationFillMode: 'both' }}
      >
        {/* Lime quarter-ring accent */}
        <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none overflow-hidden z-20">
          <div className="absolute -top-8 -right-8 w-16 h-16 rounded-full border-[6px] border-accent opacity-90 group-hover:scale-110 transition-transform duration-300"></div>
        </div>

        {/* Top Half: Deep Violet Header */}
        <div className="bg-primary p-6 relative overflow-hidden shrink-0">
          <Building2 className="absolute -bottom-6 -right-4 w-32 h-32 text-white/5 -rotate-12 group-hover:rotate-0 transition-transform duration-500 pointer-events-none" />
          <div className="relative z-10 pr-8">
            <h3 className="font-heading font-semibold text-2xl text-primary-foreground line-clamp-1 tracking-tight" title={branch.name}>{branch.name}</h3>
            <div className="mt-2">
              <span className="text-[11px] font-mono text-primary-foreground/90 uppercase bg-black/20 backdrop-blur-sm border border-white/10 inline-flex px-2 py-0.5 rounded tracking-wider shadow-sm">
                {branch.code}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Half: White Content */}
        <CardContent className="p-6 h-full flex flex-col flex-1">
          <div className="flex items-start gap-3 text-sm text-secondary mb-6 flex-1">
            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary/50" />
            <p className="line-clamp-2 leading-relaxed font-medium">{branch.address}, {branch.city}</p>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-border/40 mt-auto">
            <div className="flex items-center gap-4">
              <div className="text-xs text-secondary font-medium">
                <span className="font-bold text-foreground text-sm">{branch._count.admins}</span> Staff
              </div>
              {/* Status Pill */}
              <div className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase shadow-sm border ${
                branch.status === 'ACTIVE' 
                  ? 'bg-[#E6F4D3] text-[#005424] border-[#84B418]/30' 
                  : 'bg-rose-100 text-rose-800 border-rose-200'
              }`}>
                {branch.status}
              </div>
            </div>
            <div 
              className="inline-flex items-center justify-center rounded-full w-8 h-8 text-primary group-hover:bg-primary/5 transition-colors"
            >
              <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

export default async function BranchesPage() {
  const branches = await prisma.branch.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { 
          admins: { where: { status: 'ACTIVE' } }, 
          orders: true 
        }
      }
    }
  })

  const activeBranches = branches.filter(b => b.status === 'ACTIVE')
  const inactiveBranches = branches.filter(b => b.status === 'INACTIVE')

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold font-heading tracking-tight text-foreground">Branches</h2>
          <p className="text-muted-foreground mt-2 font-sans">Manage all physical outlet locations.</p>
        </div>
        <Link href="/super-admin/branches/new">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground min-h-[44px] rounded-full px-6 shadow-sm focus-visible:ring-2 focus-visible:ring-accent transition-all hover:-translate-y-0.5">
            <Plus className="w-5 h-5 mr-2" />
            Add New Branch
          </Button>
        </Link>
      </div>

      {branches.length === 0 ? (
        <Card className="border-dashed border-2 bg-transparent shadow-none rounded-xl">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-16 w-16 bg-primary/5 rounded-full flex items-center justify-center mb-4">
              <Building2 className="h-8 w-8 text-primary/40" />
            </div>
            <h3 className="text-xl font-heading font-semibold text-foreground mb-2">No branches found</h3>
            <p className="text-secondary max-w-sm mb-6">
              You haven't added any physical locations yet. Create your first branch to get started.
            </p>
            <Link href="/super-admin/branches/new">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full min-h-[44px] px-8">
                Create branch
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="active" className="w-full space-y-6">
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="active" className="rounded-md px-6">
              Active Branches ({activeBranches.length})
            </TabsTrigger>
            <TabsTrigger value="inactive" className="rounded-md px-6">
              Inactive Branches ({inactiveBranches.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="active" className="mt-0 outline-none">
            {activeBranches.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">No active branches found.</div>
            ) : (
              <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                {activeBranches.map((branch, index) => (
                  <BranchCard branch={branch} index={index} key={branch.id} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="inactive" className="mt-0 outline-none">
            {inactiveBranches.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">No inactive branches found.</div>
            ) : (
              <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                {inactiveBranches.map((branch, index) => (
                  <BranchCard branch={branch} index={index} key={branch.id} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
