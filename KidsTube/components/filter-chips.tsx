"use client"

import Image from "next/image"
import { memo } from "react"

interface Filter {
  id: string
  label: string
  icon?: string
  active: boolean
}

interface FilterChipsProps {
  filters: Filter[]
  activeFilter: string
  onFilterChange: (filterId: string) => void
  hasCompass?: boolean
}

function FilterChips({ filters, activeFilter, onFilterChange, hasCompass = false }: FilterChipsProps) {
  return (
    <div className="px-4 py-3">
      <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
        {hasCompass && (
          <button className="flex-shrink-0 w-10 h-8 bg-secondary rounded-full flex items-center justify-center">
            <Image src="/icons/explore.png" alt="Explore" width={16} height={16} className="object-contain" />
          </button>
        )}
        {filters.map((filter) => (
          <button
            key={filter.id}
            onClick={() => onFilterChange(filter.id)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-medium transition-colors ${
              activeFilter === filter.id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-accent"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default memo(FilterChips, (prevProps, nextProps) => {
  return (
    prevProps.activeFilter === nextProps.activeFilter &&
    prevProps.filters.length === nextProps.filters.length &&
    prevProps.hasCompass === nextProps.hasCompass
  )
})
