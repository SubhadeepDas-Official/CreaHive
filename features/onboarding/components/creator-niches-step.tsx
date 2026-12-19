"use client"

import { nicheOptions } from "@/config/profile-options"
import { MissingMark } from "@/components/shared/required-mark"
import { MultiSelect } from "@/components/shared/multi-select"
import { onboardingLabel } from "@/components/shared/form-styles"
import type { CreatorDraft } from "@/features/onboarding/creator-draft"

/** Niches on their own step so the chips fit on one screen. */

export function CreatorNichesStep({
  draft,
  missing = {},
  onChange,
}: {
  draft: CreatorDraft
  missing?: Record<string, string>
  onChange: (patch: Partial<CreatorDraft>) => void
}) {
  return (
    <div>
      <p className={onboardingLabel}>
        Niches (up to 3)
        <MissingMark missing={missing} field="niches" />
      </p>
      <MultiSelect options={nicheOptions} value={draft.niches} max={3} onChange={(niches) => onChange({ niches })} />
    </div>
  )
}
