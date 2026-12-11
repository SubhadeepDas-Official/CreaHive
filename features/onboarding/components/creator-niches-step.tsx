"use client"

import { nicheOptions } from "@/config/profile-options"
import { FieldMessage } from "@/features/onboarding/components/field-message"
import { MultiSelect } from "@/features/onboarding/components/multi-select"
import { onboardingLabel } from "@/features/onboarding/components/onboarding-styles"
import type { CreatorDraft } from "@/features/onboarding/creator-draft"

/** Niches on their own step so the chips fit on one screen. */

export function CreatorNichesStep({
  draft,
  errors,
  onChange,
}: {
  draft: CreatorDraft
  errors: Record<string, string>
  onChange: (patch: Partial<CreatorDraft>) => void
}) {
  return (
    <div>
      <p className={onboardingLabel}>Niches (up to 3)</p>
      <MultiSelect options={nicheOptions} value={draft.niches} max={3} onChange={(niches) => onChange({ niches })} />
      <FieldMessage message={errors.niches} />
    </div>
  )
}
