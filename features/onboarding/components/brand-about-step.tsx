"use client"

import { categoryOptions } from "@/config/profile-options"
import { CountedField } from "@/features/onboarding/components/counted-field"
import { FieldMessage } from "@/features/onboarding/components/field-message"
import { ImageUpload } from "@/features/onboarding/components/image-upload"
import { onboardingField, onboardingLabel } from "@/features/onboarding/components/onboarding-styles"
import { BRAND_DESCRIPTION_MAX, onboardingCopy } from "@/features/onboarding/constants"
import type { BrandDraft } from "@/features/onboarding/brand-draft"

/** Step 1. Brand name, logo, description, category, and a private link. */

export function BrandAboutStep({
  draft,
  errors,
  onChange,
  onLogoBusy,
}: {
  draft: BrandDraft
  errors: Record<string, string>
  onChange: (patch: Partial<BrandDraft>) => void
  onLogoBusy: (busy: boolean) => void
}) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-hidden py-1">
      <div className="shrink-0">
        <div className="flex items-center gap-3">
          <ImageUpload
            bucket="logos"
            placeholder={onboardingCopy.logoPlaceholder}
            previewUrl={draft.logo_url}
            error={errors.logo_url}
            onUploaded={(url) => onChange({ logo_url: url })}
            onBusy={onLogoBusy}
          />
          <div className="min-w-0 flex-1">
            <label className={onboardingLabel} htmlFor="brand-name">
              Brand name
            </label>
            <input
              id="brand-name"
              value={draft.brand_name}
              maxLength={80}
              placeholder="e.g. Hearth & Co"
              onChange={(event) => onChange({ brand_name: event.target.value })}
              className={onboardingField}
            />
          </div>
        </div>
        {errors.brand_name ? (
          <div className="flex gap-3">
            <span className="w-20 shrink-0" />
            <FieldMessage message={errors.brand_name} />
          </div>
        ) : null}
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <label className={onboardingLabel} htmlFor="description">
          Description
        </label>
        <CountedField
          id="description"
          value={draft.description}
          max={BRAND_DESCRIPTION_MAX}
          multiline
          fill
          placeholder="What do you sell?"
          onChange={(description) => onChange({ description })}
        />
        <FieldMessage message={errors.description} />
      </div>
      <div className="shrink-0">
        <label className={onboardingLabel} htmlFor="category">
          Category
        </label>
        <select
          id="category"
          value={draft.category}
          onChange={(event) => onChange({ category: event.target.value })}
          className={`${onboardingField} bg-zinc-950/70`}
        >
          <option value="">Choose a category</option>
          {categoryOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <FieldMessage message={errors.category} />
      </div>
      <div className="shrink-0">
        <label className={onboardingLabel} htmlFor="website">
          Website or Instagram
        </label>
        <input
          id="website"
          value={draft.website_or_instagram}
          placeholder="https:// or instagram.com/yourbrand"
          autoCapitalize="none"
          autoCorrect="off"
          onChange={(event) => onChange({ website_or_instagram: event.target.value })}
          className={onboardingField}
        />
        <FieldMessage message={errors.website_or_instagram} />
      </div>
    </div>
  )
}
