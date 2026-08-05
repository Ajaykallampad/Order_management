"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useCallback, useState } from "react"
import { Search } from "lucide-react"

export function ProductFilters({ categories }: { categories: string[] }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Track local state for immediate feedback
  const [currentCategory, setCurrentCategory] = useState(searchParams.get('category') || 'all')
  const [currentDiet, setCurrentDiet] = useState(searchParams.get('diet') || 'all')

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value === 'all' || value === '') {
        params.delete(name)
      } else {
        params.set(name, value)
      }
      return params.toString()
    },
    [searchParams]
  )

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    setCurrentCategory(val)
    router.push(`?${createQueryString('category', val)}`)
  }

  const handleDietChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    setCurrentDiet(val)
    router.push(`?${createQueryString('diet', val)}`)
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3 bg-card p-3 rounded-lg border shadow-sm mt-6 mb-4">
      <div className="flex items-center gap-2 px-2 text-secondary sm:border-r border-border/50">
        <Search className="w-4 h-4" />
        <span className="text-sm font-medium mr-2">Filters</span>
      </div>
      
      <div className="flex-1 flex gap-3">
        <div className="flex-1 max-w-[200px]">
          <select 
            value={currentCategory} 
            onChange={handleCategoryChange}
            className="w-full text-sm h-9 rounded-md border border-input bg-transparent px-3 py-1 shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        
        <div className="flex-1 max-w-[150px]">
          <select 
            value={currentDiet} 
            onChange={handleDietChange}
            className="w-full text-sm h-9 rounded-md border border-input bg-transparent px-3 py-1 shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="all">All Diets</option>
            <option value="veg">Veg</option>
            <option value="non-veg">Non-Veg</option>
          </select>
        </div>
      </div>
    </div>
  )
}
