"use client"

import { contentFormatOptions, nicheOptions } from "@/config/profile-options"
import { FieldMessage } from "@/components/shared/field-message"
import { MultiSelect } from "@/components/shared/multi-select"
import { socialPortfolioMessage } from "@/config/blocked-portfolio-hosts"
import { sampleLinkFields } from "@/features/onboarding/components/social-link-fields"
import { onboardingLabel } from "@/components/shared/form-styles"
import type { CreatorDraft } from "@/features/onboarding/creator-draft"

/** Step 2. Niches, formats, and social sample links. Controls are a step larger than step 1 so the card stays full. */

export function CreatorContentStep({
  draft,
  errors,
  onChange,
}: {
  draft: CreatorDraft
  errors: Record<string, string>
  onChange: (patch: Partial<CreatorDraft>) => void
}) {
  function changeLink(index: number, value: string) {
    const portfolio_links = sampleLinkFields.map((_, item) => draft.portfolio_links[item] ?? "")
    portfolio_links[index] = value
    onChange({ portfolio_links })
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col justify-between py-1">
      <div>
        <p className={`${onboardingLabel} text-[0.79rem]`}>Niches (up to 3)</p>
        <MultiSelect
          size="md"
          options={nicheOptions}
          value={draft.niches}
          max={3}
          onChange={(niches) => onChange({ niches })}
        />
        <FieldMessage message={errors.niches} />
      </div>
      <div>
        <p className={`${onboardingLabel} text-[0.79rem]`}>Content formats</p>
        <MultiSelect
          size="md"
          options={contentFormatOptions}
          value={draft.content_formats}
          onChange={(content_formats) => onChange({ content_formats })}
        />
        <FieldMessage message={errors.content_formats} />
      </div>
      <div className="space-y-[0.68rem]">
        <p className="text-xs text-white/70">{socialPortfolioMessage}</p>
        {sampleLinkFields.map((field, index) => (
          <div key={field.id}>
            <input
              value={draft.portfolio_links[index] ?? ""}
              inputMode="url"
              aria-label={`${field.label} ${index + 1}`}
              placeholder="https://drive.google.com/…"
              onChange={(event) => changeLink(index, event.target.value)}
              className="h-[2.7rem] w-full rounded-full border border-white/40 bg-white/10 px-[0.9rem] text-[0.9rem] text-white outline-none placeholder:text-white/50 focus:border-white"
            />
            <FieldMessage message={errors[`portfolio_links.${index}`]} />
          </div>
        ))}
        <FieldMessage message={errors.portfolio_links} />
      </div>
    </div>
  )
}
