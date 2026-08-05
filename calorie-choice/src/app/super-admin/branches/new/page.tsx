import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Save } from "lucide-react"
import { createBranch } from "../actions"

export default function NewBranchPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/super-admin/branches">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Create New Branch</h2>
          <p className="text-sm text-slate-500 mt-1">Add a new physical outlet to the system.</p>
        </div>
      </div>

      <Card>
        <form action={createBranch}>
          <CardHeader>
            <CardTitle>Branch Details</CardTitle>
            <CardDescription>Enter the public and internal details for this location.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Branch Name *</Label>
                <Input id="name" name="name" placeholder="e.g. Calorie Choice - Downtown" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">Branch Code *</Label>
                <Input id="code" name="code" placeholder="e.g. DTN01" required className="uppercase font-mono" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Street Address *</Label>
              <Input id="address" name="address" placeholder="123 Main St, Shop #4" required />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input id="city" name="city" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State *</Label>
                <Input id="state" name="state" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pincode">Pincode *</Label>
                <Input id="pincode" name="pincode" required />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Contact Phone *</Label>
              <Input id="phone" name="phone" type="tel" required />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
              <div className="space-y-2">
                <Label htmlFor="gstin">GSTIN (Optional)</Label>
                <Input id="gstin" name="gstin" placeholder="29ABCDE1234F1Z5" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fssaiNo">FSSAI License (Optional)</Label>
                <Input id="fssaiNo" name="fssaiNo" />
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-100">
              <Label htmlFor="remarks">Remarks (Optional)</Label>
              <Textarea id="remarks" name="remarks" placeholder="Internal remarks about this branch..." className="min-h-[100px]" />
            </div>

            <div className="pt-6 flex justify-end gap-4">
              <Link href="/super-admin/branches">
                <Button variant="outline" type="button">Cancel</Button>
              </Link>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">
                <Save className="w-4 h-4 mr-2" />
                Save Branch
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>
    </div>
  )
}
