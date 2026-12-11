"use client"

import { FieldMessage } from "@/features/onboarding/components/field-message"
import { onboardingField, onboardingLabel } from "@/features/onboarding/components/onboarding-styles"
import type { CreatorDraft } from "@/features/onboarding/creator-draft"

/** Step 3. Price, turnaround, Instagram reach, and barter. */

export function CreatorRatesStep({
  draft,
  errors,
  onChange,
}: {
  draft: CreatorDraft
  errors: Record<string, string>
  onChange: (patch: Partial<CreatorDraft>) => void
}) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-5 py-1">
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <div>
          <label className={onboardingLabel} htmlFor="price">
            Starting price (₹)
          </label>
          <input
            id="price"
            value={draft.starting_price}
            inputMode="numeric"
            placeholder="e.g. 2500"
            onChange={(event) => onChange({ starting_price: event.target.value })}
            className={onboardingField}
          />
          <FieldMessage message={errors.starting_price} />
        </div>
        <div>
          <label className={onboardingLabel} htmlFor="days">
            Turnaround (days)
          </label>
          <input
            id="days"
            value={draft.turnaround_days}
            inputMode="numeric"
            placeholder="e.g. 5"
            onChange={(event) => onChange({ turnaround_days: event.target.value })}
            className={onboardingField}
          />
          <FieldMessage message={errors.turnaround_days} />
        </div>
        <div>
          <label className={onboardingLabel} htmlFor="instagram">
            Instagram handle
          </label>
          <input
            id="instagram"
            value={draft.instagram_handle}
            placeholder="username"
            autoCapitalize="none"
            autoCorrect="off"
            onChange={(event) => onChange({ instagram_handle: event.target.value })}
            className={onboardingField}
          />
          <FieldMessage message={errors.instagram_handle} />
        </div>
        <div>
          <label className={onboardingLabel} htmlFor="followers">
            Instagram followers
          </label>
          <input
            id="followers"
            value={draft.instagram_followers}
            inputMode="numeric"
            placeholder="e.g. 12000"
            onChange={(event) => onChange({ instagram_followers: event.target.value })}
            className={onboardingField}
          />
          <FieldMessage message={errors.instagram_followers} />
        </div>
      </div>
      <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm text-white/90">
        <input
          type="checkbox"
          checked={draft.open_to_barter}
          onChange={(event) => onChange({ open_to_barter: event.target.checked })}
          className="size-5 accent-hive-lime"
        />
        Open to barter
      </label>
    </div>
  )
}
