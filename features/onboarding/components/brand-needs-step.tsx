"use client"

import { brandStageOptions, contentTypeOptions, indianStateOptions, languageOptions } from "@/config/profile-options"
import { MissingMark } from "@/components/shared/required-mark"
import { MultiSelect } from "@/components/shared/multi-select"
import { onboardingField, onboardingLabel } from "@/components/shared/form-styles"
import type { BrandDraft } from "@/features/onboarding/brand-draft"

/** Step 2. Content types, languages, stage, location, and shipping. */

export function BrandNeedsStep({
  draft,
  missing,
  onChange,
}: {
  draft: BrandDraft
  missing: Record<string, string>
  onChange: (patch: Partial<BrandDraft>) => void
}) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-hidden py-1">
      <div className="shrink-0">
        <p className={onboardingLabel}>
          Content types
          <MissingMark missing={missing} field="content_types" />
        </p>
        <MultiSelect
          size="md"
          options={contentTypeOptions}
          value={draft.content_types}
          onChange={(content_types) => onChange({ content_types })}
        />
      </div>
      <div className="mt-2 flex min-h-0 shrink-0 flex-col">
        <p className={onboardingLabel}>Preferred languages (optional)</p>
        <MultiSelect
          size="md"
          options={languageOptions}
          value={draft.preferred_languages}
          onChange={(preferred_languages) => onChange({ preferred_languages })}
        />
      </div>
      <div className="grid shrink-0 grid-cols-2 gap-x-3 gap-y-3">
        <div>
          <label className={onboardingLabel} htmlFor="brand-stage">
            Brand stage
            <MissingMark missing={missing} field="brand_stage" />
          </label>
          <select
            id="brand-stage"
            value={draft.brand_stage}
            onChange={(event) => onChange({ brand_stage: event.target.value })}
            aria-required="true"
            className={`${onboardingField} bg-zinc-950/70`}
          >
            <option value="">Choose a stage</option>
            {brandStageOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={onboardingLabel} htmlFor="founded-year">
            Founded year
            <MissingMark missing={missing} field="founded_year" />
          </label>
          <input
            id="founded-year"
            value={draft.founded_year}
            inputMode="numeric"
            placeholder="e.g. 2019"
            onChange={(event) => onChange({ founded_year: event.target.value })}
            aria-required="true"
            className={onboardingField}
          />
        </div>
        <div>
          <label className={onboardingLabel} htmlFor="brand-city">
            City
            <MissingMark missing={missing} field="city" />
          </label>
          <input
            id="brand-city"
            value={draft.city}
            maxLength={80}
            placeholder="e.g. Mumbai"
            onChange={(event) => onChange({ city: event.target.value })}
            aria-required="true"
            className={onboardingField}
          />
        </div>
        <div>
          <label className={onboardingLabel} htmlFor="brand-state">
            State
            <MissingMark missing={missing} field="state" />
          </label>
          <select
            id="brand-state"
            value={draft.state}
            onChange={(event) => onChange({ state: event.target.value })}
            aria-required="true"
            className={`${onboardingField} bg-zinc-950/70`}
          >
            <option value="">Choose a state</option>
            {indianStateOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm text-white/90">
        <input
          type="checkbox"
          checked={draft.ships_products}
          onChange={(event) => onChange({ ships_products: event.target.checked })}
          className="size-5 accent-hive-lime"
        />
        We can mail the product to the creator for the video
      </label>
    </div>
  )
}
