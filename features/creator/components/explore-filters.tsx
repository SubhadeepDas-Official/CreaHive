"use client"

/** Filter fields inside the Explore popover. Options come from the shared profile lists. */

import { brandStageOptions, categoryOptions, indianStateOptions, languageOptions, nicheOptions } from "@/config/profile-options"
import { FilterBar } from "@/components/shared/filter-bar"
import { FilterSelect } from "@/components/shared/filter-select"
import { TextInput } from "@/components/shared/text-input"
import { deadlineBands, payBands } from "@/features/creator/constants"
import type { CampaignFilter } from "@/features/creator/filter"

const productOptions = [
  { id: "yes", label: "Product included" },
  { id: "no", label: "No product" },
]

export function CampaignExploreFilters({
  values,
  onChange,
}: {
  values: CampaignFilter
  onChange: (key: keyof CampaignFilter, value: string | boolean) => void
}) {
  return (
    <div className="grid gap-3">
      <FilterBar label="Campaign filters" plain>
        <TextInput label="Search campaigns" value={values.query} onChange={(event) => onChange("query", event.target.value)} />
        <FilterSelect label="Niche" value={values.niche} options={nicheOptions} onChange={(value) => onChange("niche", value)} />
        <FilterSelect label="Language" value={values.language} options={languageOptions} onChange={(value) => onChange("language", value)} />
        <FilterSelect label="Pay" value={values.pay} options={payBands.filter((option) => option.id !== "any")} onChange={(value) => onChange("pay", value)} />
        <FilterSelect label="Deadline" value={values.deadline} options={deadlineBands.filter((option) => option.id !== "any")} onChange={(value) => onChange("deadline", value)} />
        <FilterSelect label="Free product" value={values.product} options={productOptions} onChange={(value) => onChange("product", value)} />
      </FilterBar>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={values.showIneligible}
          onChange={(event) => onChange("showIneligible", event.target.checked)}
          className="size-4 accent-[#c6f135]"
        />
        Show campaigns I&apos;m not eligible for
      </label>
    </div>
  )
}

export function BrandExploreFilters({
  values,
  onChange,
}: {
  values: { query: string; category: string; state: string; stage: string }
  onChange: (key: "query" | "category" | "state" | "stage", value: string) => void
}) {
  return (
    <FilterBar label="Brand filters" plain>
      <TextInput label="Search brands" value={values.query} onChange={(event) => onChange("query", event.target.value)} />
      <FilterSelect label="Category" value={values.category} options={categoryOptions} onChange={(value) => onChange("category", value)} />
      <FilterSelect label="State" value={values.state} options={indianStateOptions} onChange={(value) => onChange("state", value)} />
      <FilterSelect label="Stage" value={values.stage} options={brandStageOptions} onChange={(value) => onChange("stage", value)} />
    </FilterBar>
  )
}
