"use client"

import { languageOptions } from "@/config/profile-options"
import { MissingMark } from "@/components/shared/required-mark"
import { MultiSelect } from "@/components/shared/multi-select"
import { onboardingLabel } from "@/components/shared/form-styles"
import type { CreatorDraft } from "@/features/onboarding/creator-draft"

/** Languages on their own page so the first screen stays inside the viewport. */

export function CreatorLanguagesStep({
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
        Languages
        <MissingMark missing={missing} field="languages" />
      </p>
      <MultiSelect options={languageOptions} value={draft.languages} onChange={(languages) => onChange({ languages })} />
    </div>
  )
}