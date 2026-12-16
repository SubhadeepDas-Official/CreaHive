"use client"

import { languageOptions } from "@/config/profile-options"
import { FieldMessage } from "@/components/shared/field-message"
import { MultiSelect } from "@/components/shared/multi-select"
import { onboardingLabel } from "@/components/shared/form-styles"
import type { CreatorDraft } from "@/features/onboarding/creator-draft"

/** Languages on their own page so the first screen stays inside the viewport. */

export function CreatorLanguagesStep({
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
      <p className={onboardingLabel}>Languages</p>
      <MultiSelect options={languageOptions} value={draft.languages} onChange={(languages) => onChange({ languages })} />
      <FieldMessage message={errors.languages} />
    </div>
  )
}