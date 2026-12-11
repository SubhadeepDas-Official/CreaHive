"use client"

import { contentFormatOptions } from "@/config/profile-options"
import { FieldMessage } from "@/features/onboarding/components/field-message"
import { MultiSelect } from "@/features/onboarding/components/multi-select"
import { onboardingField, onboardingLabel } from "@/features/onboarding/components/onboarding-styles"
import type { CreatorDraft } from "@/features/onboarding/creator-draft"

/** Formats and sample links. Niches stay on the previous step so this page fits. */

export function CreatorSamplesStep({
  draft,
  errors,
  onChange,
}: {
  draft: CreatorDraft
  errors: Record<string, string>
  onChange: (patch: Partial<CreatorDraft>) => void
}) {
  function changeLink(index: number, value: string) {
    const portfolio_links = draft.portfolio_links.map((link, item) => (item === index ? value : link))
    onChange({ portfolio_links })
  }

  function addLink() {
    if (draft.portfolio_links.length >= 5) return
    onChange({ portfolio_links: [...draft.portfolio_links, ""] })
  }

  function removeLink(index: number) {
    if (draft.portfolio_links.length <= 2) return
    onChange({ portfolio_links: draft.portfolio_links.filter((_, item) => item !== index) })
  }

  return (
    <>
      <div>
        <p className={onboardingLabel}>Content formats</p>
        <MultiSelect
          options={contentFormatOptions}
          value={draft.content_formats}
          onChange={(content_formats) => onChange({ content_formats })}
        />
        <FieldMessage message={errors.content_formats} />
      </div>
      <div>
        <p className={onboardingLabel}>Portfolio links</p>
        <div className="space-y-1.5">
          {draft.portfolio_links.map((link, index) => (
            <div key={index}>
              <div className="flex gap-2">
                <input
                  value={link}
                  inputMode="url"
                  placeholder="https:// or yoursite.com/sample"
                  onChange={(event) => changeLink(index, event.target.value)}
                  className={onboardingField}
                />
                {draft.portfolio_links.length > 2 ? (
                  <button
                    type="button"
                    onClick={() => removeLink(index)}
                    className="cursor-pointer rounded-full border border-white/30 px-3 text-xs text-white/80"
                  >
                    Remove
                  </button>
                ) : null}
              </div>
              <FieldMessage message={errors[`portfolio_links.${index}`]} />
            </div>
          ))}
        </div>
        <FieldMessage message={errors.portfolio_links} />
        {draft.portfolio_links.length < 5 ? (
          <button type="button" onClick={addLink} className="mt-1.5 cursor-pointer text-xs font-medium text-hive-lime">
            Add another link
          </button>
        ) : null}
      </div>
    </>
  )
}
