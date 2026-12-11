"use client"

import { contentFormatOptions, nicheOptions } from "@/config/profile-options"
import { FieldMessage } from "@/features/onboarding/components/field-message"
import { MultiSelect } from "@/features/onboarding/components/multi-select"
import { SocialLinkIcon, socialLinkFields } from "@/features/onboarding/components/social-link-fields"
import { onboardingLabel } from "@/features/onboarding/components/onboarding-styles"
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
    const portfolio_links = socialLinkFields.map((_, item) => draft.portfolio_links[item] ?? "")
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
        {socialLinkFields.map((field, index) => (
          <div key={field.id}>
            <div className="flex items-center gap-[0.56rem]">
              <span className="grid size-[2.7rem] shrink-0 place-items-center rounded-full border border-white/35 text-white [&_svg]:size-[1.125rem]">
                <SocialLinkIcon id={field.id} />
              </span>
              <input
                value={draft.portfolio_links[index] ?? ""}
                inputMode="url"
                aria-label={field.label}
                placeholder={field.label}
                onChange={(event) => changeLink(index, event.target.value)}
                className="h-[2.7rem] w-full rounded-full border border-white/40 bg-white/10 px-[0.9rem] text-[0.9rem] text-white outline-none placeholder:text-white/50 focus:border-white"
              />
            </div>
            <FieldMessage message={errors[`portfolio_links.${index}`]} />
          </div>
        ))}
        <FieldMessage message={errors.portfolio_links} />
      </div>
    </div>
  )
}
