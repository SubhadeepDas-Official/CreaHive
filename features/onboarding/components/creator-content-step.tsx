"use client"

import { contentFormatOptions, nicheOptions } from "@/config/profile-options"
import { MissingMark } from "@/components/shared/required-mark"
import { MultiSelect } from "@/components/shared/multi-select"
import { socialPortfolioMessage } from "@/config/blocked-portfolio-hosts"
import { sampleLinkFields } from "@/features/onboarding/components/social-link-fields"
import { onboardingField, onboardingLabel } from "@/components/shared/form-styles"
import type { CreatorDraft } from "@/features/onboarding/creator-draft"

/** Step 2. Niches, formats, and portfolio links. This step scrolls so the last box stays reachable. */

export function CreatorContentStep({
  draft,
  missing,
  onChange,
}: {
  draft: CreatorDraft
  missing: Record<string, string>
  onChange: (patch: Partial<CreatorDraft>) => void
}) {
  function changeLink(index: number, value: string) {
    const portfolio_links = sampleLinkFields.map((_, item) => draft.portfolio_links[item] ?? "")
    portfolio_links[index] = value
    onChange({ portfolio_links })
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-y-auto py-1 pr-1.5 pb-1.5">
      <div>
        <p className={`${onboardingLabel} text-[0.79rem]`}>
          Niches (up to 3)
          <MissingMark missing={missing} field="niches" />
        </p>
        <MultiSelect
          size="md"
          options={nicheOptions}
          value={draft.niches}
          max={3}
          onChange={(niches) => onChange({ niches })}
        />
      </div>
      <div>
        <p className={`${onboardingLabel} text-[0.79rem]`}>
          Content formats
          <MissingMark missing={missing} field="content_formats" />
        </p>
        <MultiSelect
          size="md"
          options={contentFormatOptions}
          value={draft.content_formats}
          onChange={(content_formats) => onChange({ content_formats })}
        />
      </div>
      <div className="space-y-[0.68rem]">
        <p className={onboardingLabel}>
          Portfolio links
          <MissingMark missing={missing} field="portfolio_links" />
        </p>
        <p className="text-xs text-zinc-600">{socialPortfolioMessage}</p>
        {sampleLinkFields.map((field, index) => (
          <div key={field.id}>
            <input
              value={draft.portfolio_links[index] ?? ""}
              inputMode="url"
              aria-label={`${field.label} ${index + 1}`}
              placeholder="Portfolio links"
              onChange={(event) => changeLink(index, event.target.value)}
              className={onboardingField}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
