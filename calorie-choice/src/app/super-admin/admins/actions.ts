"use server"

import prisma from "@/lib/db"
import bcrypt from "bcryptjs"
import { revalidatePath } from "next/cache"
import { randomBytes } from "crypto"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function createAdmin(formData: FormData) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { error: "Unauthorized: Super Admin access required." }
  }

  // Double check admin is still active
  const adminCheck = await prisma.admin.findUnique({
    where: { email: session.user.email! },
    select: { status: true }
  })

  if (!adminCheck || adminCheck.status !== "ACTIVE") {
    return { error: "Unauthorized: Account is suspended or inactive." }
  }

  const name = formData.get("name") as string
  const email = formData.get("email") as string
  const phone = formData.get("phone") as string
  const branchId = formData.get("branchId") as string
  const empId = formData.get("empId") as string
  const remarks = formData.get("remarks") as string

  if (!name || !email || !phone || !branchId) {
    return { error: "Missing required fields" }
  }

  // Generate a random temporary password (e.g. temp-A1B2C3)
  const tempPassword = `temp-${randomBytes(3).toString("hex").toUpperCase()}`
  const passwordHash = await bcrypt.hash(tempPassword, 10)

  try {
    const admin = await prisma.admin.create({
      data: {
        role: "BRANCH_ADMIN",
        name,
        email,
        phone,
        branchId,
        empId: empId || null,
        remarks: remarks || null,
        passwordHash,
        status: "ACTIVE", // They are active immediately, though we could force a password reset logic later
        createdBy: session.user.email || "SUPER_ADMIN",
      }
    })

    revalidatePath("/super-admin/admins")
    
    // Return the generated password so the Super Admin can hand it over
    return { success: true, tempPassword }
  } catch (error: any) {
    if (error.code === 'P2002') {
        return { error: "Email, Phone, or Emp ID already exists." }
    }
    return { error: "Failed to create admin." }
  }
}

export async function deactivateAdmin(id: string) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") {
    throw new Error("Unauthorized")
  }

  await prisma.admin.update({
    where: { id },
    data: { status: "SUSPENDED" }
  })
  
  revalidatePath("/super-admin/admins")
}

export async function reactivateAdmin(id: string) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") {
    throw new Error("Unauthorized")
  }

  await prisma.admin.update({
    where: { id },
    data: { status: "ACTIVE" }
  })
  
  revalidatePath("/super-admin/admins")
}

export async function updateAdmin(id: string, formData: FormData) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") {
    throw new Error("Unauthorized: Super Admin access required.")
  }

  const name = formData.get("name") as string
  const email = formData.get("email") as string
  const phone = formData.get("phone") as string
  const branchId = formData.get("branchId") as string
  const empId = formData.get("empId") as string
  const remarks = formData.get("remarks") as string

  if (!name || !email || !phone || !branchId) {
    throw new Error("Missing required fields")
  }

  try {
    await prisma.admin.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        branchId,
        empId: empId || null,
        remarks: remarks || null,
      }
    })
    
    revalidatePath("/super-admin/admins")
    return { success: true }
  } catch (error: any) {
    if (error.code === 'P2002') {
        return { error: "Email, Phone, or Emp ID already exists." }
    }
    return { error: "Failed to update admin." }
  }
}

