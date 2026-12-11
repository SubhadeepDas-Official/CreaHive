"use client"

import { useMemo, useState } from "react"
import { brandStageOptions, categoryOptions, indianStateOptions } from "@/config/profile-options"
import { BrandCard } from "@/components/shared/brand-card"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterBar } from "@/components/shared/filter-bar"
import { glassField } from "@/components/shared/glass"
import { filterBrands } from "@/features/creator/filter"
import type { ExploreBrand } from "@/features/creator/types"

/** Brand explore. Category, state, and stage filters run on the mock brands. */

export function ExploreBrands({ brands }: { brands: ExploreBrand[] }) {
  const [filters, setFilters] = useState({ query: "", category: "any", state: "any", stage: "any" })
  const visible = useMemo(() => filterBrands(brands, filters), [brands, filters])

  function set(key: string, value: string) {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  return (
    <div className="grid gap-3">
      <FilterBar label="Brand filters">
        <input
          value={filters.query}
          onChange={(event) => set("query", event.target.value)}
          placeholder="Search brands"
          aria-label="Search brands"
          className={glassField}
        />
        <Choice label="Category" value={filters.category} options={categoryOptions} onChange={(value) => set("category", value)} />
        <Choice label="State" value={filters.state} options={indianStateOptions} onChange={(value) => set("state", value)} />
        <Choice label="Stage" value={filters.stage} options={brandStageOptions} onChange={(value) => set("stage", value)} />
      </FilterBar>
      {visible.length === 0 ? (
        <EmptyState title="No brands match" body="Try another category, state, or stage." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((brand) => (
            <BrandCard
              key={brand.id}
              href={brand.href}
              name={brand.name}
              initials={brand.initials}
              category={brand.categoryLabel}
              city={brand.city}
              stage={brand.stageLabel}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: readonly { id: string; label: string }[]
  onChange: (value: string) => void
}) {
  return (
    <select className={glassField} aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="any">Any {label.toLowerCase()}</option>
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
