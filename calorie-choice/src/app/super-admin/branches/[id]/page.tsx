import prisma from "@/lib/db"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, Building2, MapPin, Phone, FileText, Users, Clock, Edit } from "lucide-react"
import { EditBranchSheet } from "./edit-branch-sheet"

// Helper to create a radial stat ring
const RadialStat = ({ label, value, colorClass }: { label: string, value: number, colorClass: string }) => (
  <div className="flex flex-col items-center justify-center p-2 sm:p-4">
    <div className={`relative flex items-center justify-center w-16 h-16 sm:w-24 sm:h-24 rounded-full border-4 sm:border-[6px] ${colorClass} mb-2 sm:mb-3`}>
      <span className="text-xl sm:text-2xl font-bold font-heading text-foreground">{value}</span>
    </div>
    <span className="text-[10px] sm:text-xs font-semibold text-secondary uppercase tracking-wider text-center">{label}</span>
  </div>
)

export default async function BranchDetailsPage({ params }: { params: { id: string } }) {
  const branchId = params.id

  const branch = await prisma.branch.findUnique({
    where: { id: branchId },
    include: {
      admins: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          lastLoginAt: true
        }
      },
      _count: {
        select: { orders: true, dailyMenus: true, branchProducts: true }
      }
    }
  })

  if (!branch) {
    notFound()
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <Link href="/super-admin/branches">
          <Button variant="outline" size="icon" className="h-9 w-9 rounded-full focus-visible:ring-accent shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold font-heading tracking-tight text-foreground">{branch.name}</h2>
          <p className="text-sm sm:text-base text-secondary mt-1">Manage branch details and personnel.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Branch Info Card */}
        <Card className="lg:col-span-2 rounded-xl shadow-sm border-border/50 overflow-hidden">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle className="text-xl flex items-center gap-2 font-heading">
                  <Building2 className="h-5 w-5 text-accent shrink-0" />
                  Branch Information
                </CardTitle>
                <CardDescription>Primary details and location.</CardDescription>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${branch.status === 'ACTIVE' ? 'bg-[#E6F4D3] text-[#005424]' : 'bg-rose-100 text-rose-800'}`}>
                  {branch.status}
                </div>
                <div className="ml-auto sm:ml-0">
                  <EditBranchSheet branch={branch} />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8 text-sm">
            <div>
              <p className="text-secondary mb-1 flex items-center gap-2 font-medium"><FileText className="h-4 w-4" /> Branch Code</p>
              <p className="font-mono bg-muted inline-block px-2 py-0.5 rounded text-foreground font-medium tracking-wide">{branch.code}</p>
            </div>
            <div>
              <p className="text-secondary mb-1 flex items-center gap-2 font-medium"><Phone className="h-4 w-4" /> Phone Number</p>
              <p className="font-medium text-foreground">{branch.phone}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-secondary mb-1 flex items-center gap-2 font-medium"><MapPin className="h-4 w-4" /> Address</p>
              <p className="font-medium text-foreground leading-relaxed">{branch.address}, {branch.city}, {branch.state} - {branch.pincode}</p>
            </div>
            {branch.gstin && (
              <div>
                <p className="text-secondary mb-1 font-medium">GSTIN</p>
                <p className="font-mono text-foreground break-all">{branch.gstin}</p>
              </div>
            )}
            {branch.fssaiNo && (
              <div>
                <p className="text-secondary mb-1 font-medium">FSSAI Number</p>
                <p className="font-mono text-foreground break-all">{branch.fssaiNo}</p>
              </div>
            )}
            <div>
              <p className="text-secondary mb-1 flex items-center gap-2 font-medium"><Clock className="h-4 w-4" /> Created At</p>
              <p className="text-foreground">{new Date(branch.createdAt).toLocaleDateString()}</p>
            </div>
          </CardContent>
        </Card>

        {/* Stats Card (Radial Motif) */}
        <Card className="rounded-xl shadow-sm border-border/50 overflow-hidden">
          <CardHeader>
            <CardTitle className="text-xl font-heading">Quick Stats</CardTitle>
            <CardDescription>Overview of branch activity.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              <RadialStat label="Orders" value={branch._count.orders} colorClass="border-primary/20 text-primary" />
              <RadialStat label="Personnel" value={branch.admins.filter(a => a.status === 'ACTIVE').length} colorClass="border-accent/80 text-accent" />
              <RadialStat label="Products" value={branch._count.branchProducts} colorClass="border-emerald-500/30 text-emerald-600" />
              <RadialStat label="Daily Menus" value={branch._count.dailyMenus} colorClass="border-blue-500/30 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        {/* Personnel Card */}
        <Card className="lg:col-span-3 rounded-xl shadow-sm border-border/50 overflow-hidden">
          <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-xl flex items-center gap-2 font-heading">
                <Users className="h-5 w-5 text-accent shrink-0" />
                Branch Personnel
              </CardTitle>
              <CardDescription>Admins and staff assigned to this location.</CardDescription>
            </div>
            <Link href={`/super-admin/admins/new?branchId=${branch.id}`} className="w-full sm:w-auto">
              <Button size="sm" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-4 focus-visible:ring-2 focus-visible:ring-accent">Add Staff</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {branch.admins.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center bg-muted/30 rounded-xl border border-dashed border-border/50">
                <div className="h-12 w-12 bg-primary/5 rounded-full flex items-center justify-center mb-3">
                  <Users className="h-6 w-6 text-primary/40" />
                </div>
                <h3 className="font-heading font-semibold text-foreground mb-1">No personnel assigned</h3>
                <p className="text-sm text-secondary mb-4 max-w-sm">Add managers and staff to allow them to log into this branch.</p>
                <Link href={`/super-admin/admins/new?branchId=${branch.id}`}>
                  <Button variant="outline" className="rounded-full h-9">Assign Personnel</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Active & Invited Staff */}
                {branch.admins.some(a => a.status !== 'SUSPENDED') && (
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">Active Staff</h4>
                    <div className="overflow-x-auto border border-border/30 rounded-lg">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs text-secondary uppercase bg-muted/50">
                          <tr>
                            <th className="px-4 py-3 font-semibold tracking-wider">Name</th>
                            <th className="px-4 py-3 font-semibold tracking-wider">Role</th>
                            <th className="px-4 py-3 font-semibold tracking-wider">Status</th>
                            <th className="px-4 py-3 font-semibold tracking-wider">Last Login</th>
                          </tr>
                        </thead>
                        <tbody>
                          {branch.admins.filter(a => a.status !== 'SUSPENDED').map((admin) => (
                            <tr key={admin.id} className="border-t border-border/30 hover:bg-muted/20 transition-colors">
                              <td className="px-4 py-4">
                                <p className="font-medium text-foreground">{admin.name}</p>
                                <p className="text-secondary text-xs mt-0.5">{admin.email}</p>
                              </td>
                              <td className="px-4 py-4">
                                <span className="bg-muted text-foreground px-2 py-1 rounded text-xs font-medium tracking-wide">
                                  {admin.role.replace('_', ' ')}
                                </span>
                              </td>
                              <td className="px-4 py-4">
                                <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${admin.status === 'ACTIVE' ? 'bg-[#E6F4D3] text-[#005424]' : 'bg-amber-100 text-amber-800'}`}>
                                  {admin.status}
                                </span>
                              </td>
                              <td className="px-4 py-4 text-secondary">
                                {admin.lastLoginAt ? new Date(admin.lastLoginAt).toLocaleDateString() : 'Never'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Suspended Staff */}
                {branch.admins.some(a => a.status === 'SUSPENDED') && (
                  <div>
                    <h4 className="text-sm font-semibold text-rose-800 mb-3 uppercase tracking-wider">Suspended Staff</h4>
                    <div className="overflow-x-auto border border-border/30 rounded-lg opacity-80">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs text-secondary uppercase bg-muted/50">
                          <tr>
                            <th className="px-4 py-3 font-semibold tracking-wider">Name</th>
                            <th className="px-4 py-3 font-semibold tracking-wider">Role</th>
                            <th className="px-4 py-3 font-semibold tracking-wider">Status</th>
                            <th className="px-4 py-3 font-semibold tracking-wider">Last Login</th>
                          </tr>
                        </thead>
                        <tbody>
                          {branch.admins.filter(a => a.status === 'SUSPENDED').map((admin) => (
                            <tr key={admin.id} className="border-t border-border/30 hover:bg-muted/20 transition-colors">
                              <td className="px-4 py-4">
                                <p className="font-medium text-foreground">{admin.name}</p>
                                <p className="text-secondary text-xs mt-0.5">{admin.email}</p>
                              </td>
                              <td className="px-4 py-4">
                                <span className="bg-muted text-foreground px-2 py-1 rounded text-xs font-medium tracking-wide">
                                  {admin.role.replace('_', ' ')}
                                </span>
                              </td>
                              <td className="px-4 py-4">
                                <span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-rose-100 text-rose-800">
                                  {admin.status}
                                </span>
                              </td>
                              <td className="px-4 py-4 text-secondary">
                                {admin.lastLoginAt ? new Date(admin.lastLoginAt).toLocaleDateString() : 'Never'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
