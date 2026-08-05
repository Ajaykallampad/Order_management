"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Save, Copy, CheckCircle2 } from "lucide-react"
import { createAdmin } from "../actions"

export default function AdminForm({ branches }: { branches: { id: string; name: string }[] }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [successData, setSuccessData] = useState<{ tempPassword: string } | null>(null)
  const [copied, setCopied] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError("")
    
    const result = await createAdmin(formData)
    
    if (result.error) {
      setError(result.error)
    } else if (result.success && result.tempPassword) {
      setSuccessData({ tempPassword: result.tempPassword })
    }
    
    setLoading(false)
  }

  const copyToClipboard = () => {
    if (successData?.tempPassword) {
      navigator.clipboard.writeText(successData.tempPassword)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (successData) {
    return (
      <Card className="max-w-md mx-auto mt-12 border-emerald-200 bg-emerald-50/50">
        <CardContent className="pt-6 flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Admin Created Successfully!</h3>
          <p className="text-slate-600 text-sm mb-6">
            Please copy this temporary password and securely send it to the new branch manager. They will use this to log in.
          </p>
          
          <div className="w-full bg-white border border-slate-200 rounded-lg p-4 mb-6 flex items-center justify-between">
            <code className="text-lg font-mono font-bold text-slate-900">{successData.tempPassword}</code>
            <Button variant="ghost" size="icon" onClick={copyToClipboard} className="text-slate-500 hover:text-emerald-600">
              {copied ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
            </Button>
          </div>

          <Link href="/super-admin/admins" className="w-full">
            <Button className="w-full bg-slate-900 hover:bg-slate-800">Return to Admins List</Button>
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/super-admin/admins">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Invite Branch Admin</h2>
          <p className="text-sm text-slate-500 mt-1">Create an account for a new branch manager.</p>
        </div>
      </div>

      <Card>
        <form action={handleSubmit}>
          <CardHeader>
            <CardTitle>Admin Details</CardTitle>
            <CardDescription>We will generate a secure temporary password for this user.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <div className="p-3 bg-rose-50 text-rose-600 text-sm rounded-md border border-rose-200">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="branchId">Assign to Branch *</Label>
              <select 
                id="branchId" 
                name="branchId" 
                required 
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select a branch...</option>
                {branches.map(branch => (
                  <option key={branch.id} value={branch.id}>{branch.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input id="name" name="name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="empId">Employee ID (Optional)</Label>
                <Input id="empId" name="empId" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input id="email" name="email" type="email" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input id="phone" name="phone" type="tel" required />
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-100">
              <Label htmlFor="remarks">Remarks (Optional)</Label>
              <Textarea id="remarks" name="remarks" placeholder="Internal remarks about this admin..." className="min-h-[100px]" />
            </div>

            <div className="pt-6 flex justify-end gap-4">
              <Link href="/super-admin/admins">
                <Button variant="outline" type="button">Cancel</Button>
              </Link>
              <Button type="submit" disabled={loading} className="bg-emerald-600 hover:bg-emerald-700">
                <Save className="w-4 h-4 mr-2" />
                {loading ? "Creating..." : "Create & Generate Password"}
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>
    </div>
  )
}
