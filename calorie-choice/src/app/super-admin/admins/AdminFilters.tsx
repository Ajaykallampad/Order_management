"use client"

import { useRouter, useSearchParams } from "next/navigation"

export function AdminFilters({ branches }: { branches: { id: string; name: string }[] }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentBranch = searchParams.get("branchId") || "all"

  const handleBranchChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value
    const params = new URLSearchParams(searchParams.toString())
    if (value === "all") {
      params.delete("branchId")
    } else {
      params.set("branchId", value)
    }
    router.push(`?${params.toString()}`)
  }

  return (
    <div className="flex items-center gap-4 mb-6">
      <div className="w-[250px]">
        <select 
          value={currentBranch} 
          onChange={handleBranchChange}
          className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="all">All Branches</option>
          {branches.map(branch => (
            <option key={branch.id} value={branch.id}>
              {branch.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

