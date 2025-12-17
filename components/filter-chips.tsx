"use client"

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

export default function FilterChips({ filters, activeFilter, onFilterChange, hasCompass = false }: FilterChipsProps) {
  return null
}
