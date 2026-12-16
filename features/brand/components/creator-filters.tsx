"use client"

/** All option labels come from the same profile config used by onboarding. */
import { FilterBar } from "@/components/shared/filter-bar"
import { FilterSelect } from "@/components/shared/filter-select"
import { TextInput } from "@/components/shared/text-input"
import {
  indianStateOptions,
  languageOptions,
  nicheOptions,
} from "@/config/profile-options"
import type { CreatorFilters as Filters } from "@/features/brand/types"

export function CreatorFilters({
  values,
  onChange,
}: {
  values: Filters
  onChange: (key: keyof Filters, value: string) => void
}) {
  return (
    <FilterBar label="Creator filters" plain>
      <TextInput
        label="Search creators"
        value={values.query}
        onChange={(event) => onChange("query", event.target.value)}
      />
      <TextInput
        label="Minimum followers"
        type="number"
        min={0}
        value={values.followersMin}
        onChange={(event) => onChange("followersMin", event.target.value)}
      />
      <TextInput
        label="Maximum followers"
        type="number"
        min={0}
        value={values.followersMax}
        onChange={(event) => onChange("followersMax", event.target.value)}
      />
      <FilterSelect
        label="Niche"
        value={values.niche}
        options={nicheOptions}
        onChange={(value) => onChange("niche", value)}
      />
      <FilterSelect
        label="Language"
        value={values.language}
        options={languageOptions}
        onChange={(value) => onChange("language", value)}
      />
      <FilterSelect
        label="State"
        value={values.state}
        options={indianStateOptions}
        onChange={(value) => onChange("state", value)}
      />
      <TextInput
        label="City"
        value={values.city}
        onChange={(event) => onChange("city", event.target.value)}
      />
      <TextInput
        label="Minimum starting price (₹)"
        type="number"
        min={0}
        value={values.priceMin}
        onChange={(event) => onChange("priceMin", event.target.value)}
      />
      <TextInput
        label="Maximum starting price (₹)"
        type="number"
        min={0}
        value={values.priceMax}
        onChange={(event) => onChange("priceMax", event.target.value)}
      />
      <TextInput
        label="Maximum turnaround (days)"
        type="number"
        min={1}
        value={values.turnaround}
        onChange={(event) => onChange("turnaround", event.target.value)}
      />
    </FilterBar>
  )
}
