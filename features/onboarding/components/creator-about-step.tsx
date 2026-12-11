"use client"

import { indianStateOptions, languageOptions } from "@/config/profile-options"
import { CountedField } from "@/features/onboarding/components/counted-field"
import { FieldMessage } from "@/features/onboarding/components/field-message"
import { ImageUpload } from "@/features/onboarding/components/image-upload"
import { MultiSelect } from "@/features/onboarding/components/multi-select"
import { onboardingField, onboardingLabel } from "@/features/onboarding/components/onboarding-styles"
import { CREATOR_BIO_MAX } from "@/features/onboarding/constants"
import type { CreatorDraft } from "@/features/onboarding/creator-draft"

/** Step 1. Name, photo, bio, city, state, and languages. */

export function CreatorAboutStep({
  draft,
  errors,
  onChange,
  onPhotoBusy,
}: {
  draft: CreatorDraft
  errors: Record<string, string>
  onChange: (patch: Partial<CreatorDraft>) => void
  onPhotoBusy: (busy: boolean) => void
}) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-hidden py-1">
      <div className="shrink-0">
        <div className="flex items-center gap-3">
          <ImageUpload
            bucket="avatars"
            previewUrl={draft.photo_url}
            error={errors.photo_url}
            onUploaded={(url) => onChange({ photo_url: url })}
            onBusy={onPhotoBusy}
          />
          <div className="min-w-0 flex-1">
            <label className={onboardingLabel} htmlFor="display-name">
              Display name
            </label>
            <input
              id="display-name"
              value={draft.display_name}
              maxLength={40}
              placeholder="e.g. Riya S."
              onChange={(event) => onChange({ display_name: event.target.value })}
              className={onboardingField}
            />
          </div>
        </div>
        {errors.display_name ? (
          <div className="flex gap-3">
            <span className="w-20 shrink-0" />
            <FieldMessage message={errors.display_name} />
          </div>
        ) : null}
      </div>
      <div className="flex min-h-0 flex-[5] flex-col">
        <label className={onboardingLabel} htmlFor="bio">
          Bio
        </label>
        <CountedField
          id="bio"
          value={draft.bio}
          max={CREATOR_BIO_MAX}
          multiline
          fill
          placeholder="What kind of videos do you make?"
          onChange={(bio) => onChange({ bio })}
        />
        <FieldMessage message={errors.bio} />
      </div>
      <div className="flex shrink-0 gap-3">
        <div className="min-w-0 flex-1">
          <label className={onboardingLabel} htmlFor="city">
            City
          </label>
          <input
            id="city"
            value={draft.city}
            maxLength={80}
            placeholder="e.g. Mumbai"
            onChange={(event) => onChange({ city: event.target.value })}
            className={onboardingField}
          />
          <FieldMessage message={errors.city} />
        </div>
        <div className="min-w-0 flex-1">
          <label className={onboardingLabel} htmlFor="state">
            State
          </label>
          <select
            id="state"
            value={draft.state}
            onChange={(event) => onChange({ state: event.target.value })}
            className={`${onboardingField} bg-zinc-950/70`}
          >
            <option value="">Choose a state</option>
            {indianStateOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldMessage message={errors.state} />
        </div>
      </div>
      {/* Does not shrink, so the warning line cannot clip the last language row. */}
      <div className="flex shrink-0 grow-[4] basis-0 flex-col pb-2">
        <p className={onboardingLabel}>Languages</p>
        <MultiSelect
          size="md"
          options={languageOptions}
          value={draft.languages}
          onChange={(languages) => onChange({ languages })}
        />
        <FieldMessage message={errors.languages} />
      </div>
    </div>
  )
}
