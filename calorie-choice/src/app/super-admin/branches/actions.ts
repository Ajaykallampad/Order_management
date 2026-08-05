"use server"

import prisma from "@/lib/db"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function createBranch(formData: FormData) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") {
    throw new Error("Unauthorized: Super Admin access required.")
  }

  // Double check admin is still active
  const adminCheck = await prisma.admin.findUnique({
    where: { email: session.user.email! },
    select: { status: true }
  })

  if (!adminCheck || adminCheck.status !== "ACTIVE") {
    throw new Error("Unauthorized: Account is suspended or inactive.")
  }

  // In a real app, use Zod for validation.
  const name = formData.get("name") as string
  const code = formData.get("code") as string
  const phone = formData.get("phone") as string
  const address = formData.get("address") as string
  const city = formData.get("city") as string
  const state = formData.get("state") as string
  const pincode = formData.get("pincode") as string
  const gstin = formData.get("gstin") as string
  const fssaiNo = formData.get("fssaiNo") as string
  const remarks = formData.get("remarks") as string

  if (!name || !code || !phone || !address || !city || !state || !pincode) {
    throw new Error("Missing required fields")
  }

  // Ensure code is unique
  const existingBranch = await prisma.branch.findUnique({ where: { code } })
  if (existingBranch) {
    throw new Error("Branch code must be unique")
  }

  // Create branch
  const branch = await prisma.branch.create({
    data: {
      name,
      code,
      phone,
      address,
      city,
      state,
      pincode,
      gstin: gstin || null,
      fssaiNo: fssaiNo || null,
      remarks: remarks || null,
      createdBy: session.user.email || "SUPER_ADMIN",
    }
  })

  // Revalidate the branches page to show the new data
  revalidatePath("/super-admin/branches")
  
  // Redirect back to list
  redirect("/super-admin/branches")
}

export async function updateBranch(id: string, formData: FormData) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") {
    throw new Error("Unauthorized: Super Admin access required.")
  }

  const name = formData.get("name") as string
  const phone = formData.get("phone") as string
  const address = formData.get("address") as string
  const city = formData.get("city") as string
  const state = formData.get("state") as string
  const pincode = formData.get("pincode") as string
  const gstin = formData.get("gstin") as string
  const fssaiNo = formData.get("fssaiNo") as string
  const status = formData.get("status") as string
  const remarks = formData.get("remarks") as string

  if (!name || !phone || !address || !city || !state || !pincode) {
    throw new Error("Missing required fields")
  }

  await prisma.branch.update({
    where: { id },
    data: {
      name,
      phone,
      address,
      city,
      state,
      pincode,
      gstin: gstin || null,
      fssaiNo: fssaiNo || null,
      remarks: remarks || null,
      status: status === "ACTIVE" || status === "INACTIVE" ? status : undefined,
    }
  })

  revalidatePath(`/super-admin/branches/${id}`)
  revalidatePath("/super-admin/branches")
  return { success: true }
}
