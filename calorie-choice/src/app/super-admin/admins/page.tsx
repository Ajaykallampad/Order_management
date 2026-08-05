import prisma from "@/lib/db"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Users, Plus, ShieldCheck } from "lucide-react"
import { AdminActionsRow } from "./admin-actions"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AdminFilters } from "./AdminFilters"

function AdminCard({ admin, index }: { admin: any, index: number }) {
  return (
    <Card 
      key={admin.id} 
      className="overflow-hidden rounded-xl border-border/50 shadow-sm hover:shadow-lg transition-all duration-150 hover:-translate-y-1 bg-card flex flex-col"
      style={{ animationDelay: `${index * 40}ms`, animationFillMode: 'both' }}
    >
      <CardContent className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-6">
          <div className="flex gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary font-heading font-bold text-lg">
              {admin.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="font-heading font-semibold text-foreground text-lg">{admin.name}</h3>
              <p className="text-sm text-secondary">{admin.email}</p>
            </div>
          </div>
          <div className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
            admin.status === 'ACTIVE' ? 'bg-[#E6F4D3] text-[#005424]' : 
            admin.status === 'INVITED' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-800'
          }`}>
            {admin.status}
          </div>
        </div>

        <div className="flex flex-col gap-3 text-sm text-secondary bg-muted/30 p-4 rounded-lg flex-1 border border-border/40">
          <div className="flex justify-between items-center">
            <span className="font-medium text-secondary">Branch</span>
            <span className="font-semibold text-foreground flex items-center gap-1.5 bg-background px-2 py-0.5 rounded border border-border/50 shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-accent" />
              {admin.branch?.name || 'Unassigned'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-medium text-secondary">Phone</span>
            <span className="font-medium text-foreground">{admin.phone}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-medium text-secondary">Emp ID</span>
            <span className="font-medium text-foreground">{admin.empId || 'N/A'}</span>
          </div>
        </div>

        {/* Actions Row */}
        <AdminActionsRow adminId={admin.id} status={admin.status} />
      </CardContent>
    </Card>
  )
}

export default async function AdminsPage({ searchParams }: { searchParams: { branchId?: string } }) {
  const branchId = searchParams.branchId

  const whereClause: any = { role: "BRANCH_ADMIN" }
  if (branchId) {
    whereClause.branchId = branchId
  }

  const [admins, branches] = await Promise.all([
    prisma.admin.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: { branch: true }
    }),
    prisma.branch.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' }
    })
  ])

  const activeAdmins = admins.filter(a => a.status === 'ACTIVE' || a.status === 'INVITED')
  const inactiveAdmins = admins.filter(a => a.status === 'SUSPENDED')

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold font-heading tracking-tight text-foreground">Branch Admins</h2>
          <p className="text-secondary mt-2">Manage the managers of your physical outlets.</p>
        </div>
        <Link href="/super-admin/admins/new">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground min-h-[44px] rounded-full px-6 shadow-sm focus-visible:ring-2 focus-visible:ring-accent transition-all hover:-translate-y-0.5">
            <Plus className="w-5 h-5 mr-2" />
            Invite Admin
          </Button>
        </Link>
      </div>

      <AdminFilters branches={branches} />

      {admins.length === 0 && !branchId ? (
        <Card className="border-dashed border-2 bg-transparent shadow-none rounded-xl">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-16 w-16 bg-primary/5 rounded-full flex items-center justify-center mb-4">
              <Users className="h-8 w-8 text-primary/40" />
            </div>
            <h3 className="text-xl font-heading font-semibold text-foreground mb-2">No branch admins found</h3>
            <p className="text-secondary max-w-sm mb-6">
              Invite your first branch manager to start running an outlet securely.
            </p>
            <Link href="/super-admin/admins/new">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full min-h-[44px] px-8">
                Invite admin
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="active" className="w-full space-y-6">
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="active" className="rounded-md px-6">
              Active / Invited ({activeAdmins.length})
            </TabsTrigger>
            <TabsTrigger value="inactive" className="rounded-md px-6">
              Suspended ({inactiveAdmins.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="active" className="mt-0 outline-none">
            {activeAdmins.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">No active admins found.</div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {activeAdmins.map((admin, index) => (
                  <AdminCard admin={admin} index={index} key={admin.id} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="inactive" className="mt-0 outline-none">
            {inactiveAdmins.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">No suspended admins found.</div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {inactiveAdmins.map((admin, index) => (
                  <AdminCard admin={admin} index={index} key={admin.id} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}

