"use client"

import { useMemo, useState } from "react"
import { languageOptions, nicheOptions } from "@/config/profile-options"
import { CampaignCard } from "@/components/shared/campaign-card"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterBar } from "@/components/shared/filter-bar"
import { glassField } from "@/components/shared/glass"
import { deadlineBands, payBands } from "@/features/creator/constants"
import { filterCampaigns } from "@/features/creator/filter"
import type { ExploreCampaign } from "@/features/creator/types"

/** Campaign explore. Filters, sort, and the eligibility toggle all run on the mock list. */

export function ExploreCampaigns({ campaigns }: { campaigns: ExploreCampaign[] }) {
  const [filters, setFilters] = useState({
    query: "",
    niche: "any",
    language: "any",
    pay: "any",
    deadline: "any",
    product: "any",
    sort: "newest" as "newest" | "match",
    showIneligible: false,
  })
  const visible = useMemo(() => filterCampaigns(campaigns, filters), [campaigns, filters])

  function set(key: string, value: string | boolean) {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  return (
    <div className="grid gap-3">
      <FilterBar label="Campaign filters">
        <input
          value={filters.query}
          onChange={(event) => set("query", event.target.value)}
          placeholder="Search campaigns"
          className={glassField}
          aria-label="Search campaigns"
        />
        <Select label="Niche" value={filters.niche} onChange={(value) => set("niche", value)} options={nicheOptions} />
        <Select label="Language" value={filters.language} onChange={(value) => set("language", value)} options={languageOptions} />
        <Select label="Pay" value={filters.pay} onChange={(value) => set("pay", value)} options={payBands} includeAny={false} />
        <Select label="Deadline" value={filters.deadline} onChange={(value) => set("deadline", value)} options={deadlineBands} includeAny={false} />
        <Select
          label="Free product"
          value={filters.product}
          onChange={(value) => set("product", value)}
          options={[
            { id: "any", label: "Product: any" },
            { id: "yes", label: "Product included" },
            { id: "no", label: "No product" },
          ]}
          includeAny={false}
        />
        <Select
          label="Sort"
          value={filters.sort}
          onChange={(value) => set("sort", value)}
          options={[
            { id: "newest", label: "Newest" },
            { id: "match", label: "Best match" },
          ]}
          includeAny={false}
        />
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input
            type="checkbox"
            checked={filters.showIneligible}
            onChange={(event) => set("showIneligible", event.target.checked)}
            className="size-4 accent-[#c6f135]"
          />
          Show campaigns I&apos;m not eligible for
        </label>
      </FilterBar>
      {visible.length === 0 ? (
        <EmptyState title="No campaigns match" body="Try another niche, language, or pay range." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {visible.map((campaign) => (
            <CampaignCard key={campaign.id} {...campaign} niches={campaign.nicheLabels} />
          ))}
        </div>
      )}
    </div>
  )
}

function Select({
  label,
  value,
  onChange,
  options,
  includeAny = true,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly { id: string; label: string }[]
  includeAny?: boolean
}) {
  return (
    <select className={glassField} aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      {includeAny ? <option value="any">Any {label.toLowerCase()}</option> : null}
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
