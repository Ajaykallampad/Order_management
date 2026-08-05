"use client"

import { Button } from "@/components/ui/button"
import { Edit, Mail, Ban, CheckCircle } from "lucide-react"
import { deactivateAdmin, reactivateAdmin } from "./actions"
import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

export function AdminActionsRow({ adminId, status }: { adminId: string, status: string }) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleDeactivate = () => {
    if (!confirm("Are you sure you want to deactivate this admin? They will lose access to the system immediately.")) return;
    startTransition(async () => {
      try {
        await deactivateAdmin(adminId)
      } catch (err) {
        alert("Failed to deactivate admin.")
      }
    })
  }

  const handleReactivate = () => {
    startTransition(async () => {
      try {
        await reactivateAdmin(adminId)
      } catch (err) {
        alert("Failed to reactivate admin.")
      }
    })
  }

  const handleEdit = () => {
    router.push(`/super-admin/admins/${adminId}/edit`)
  }

  const handleResend = () => {
    alert("Resend functionality coming soon.")
  }

  return (
    <div className="mt-4 pt-4 border-t border-border/40 flex justify-between items-center gap-2">
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={handleEdit}
        disabled={isPending}
        className="text-secondary hover:text-primary min-h-[44px] flex-1 font-medium tracking-wide"
      >
        <Edit className="w-4 h-4 mr-1.5" />
        Edit
      </Button>
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={handleResend}
        disabled={isPending}
        className="text-secondary hover:text-amber-600 min-h-[44px] flex-1 font-medium tracking-wide"
      >
        <Mail className="w-4 h-4 mr-1.5" />
        Resend
      </Button>
      
      {status !== 'SUSPENDED' ? (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleDeactivate}
          disabled={isPending}
          className="text-secondary hover:text-destructive min-h-[44px] flex-1 font-medium tracking-wide"
        >
          <Ban className="w-4 h-4 mr-1.5" />
          Deactivate
        </Button>
      ) : (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleReactivate}
          disabled={isPending}
          className="text-secondary hover:text-emerald-600 min-h-[44px] flex-1 font-medium tracking-wide"
        >
          <CheckCircle className="w-4 h-4 mr-1.5" />
          Activate
        </Button>
      )}
    </div>
  )
}
