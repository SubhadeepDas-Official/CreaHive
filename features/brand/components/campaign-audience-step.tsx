"use client"

/** Audience and payout fields reuse the same choices creators are checked against. */
import { MissingMark } from "@/components/shared/required-mark"
import { MultiSelect } from "@/components/shared/multi-select"
import { FormField } from "@/components/shared/form-field"
import { CampaignNumberField } from "@/features/brand/components/campaign-number-field"
import { languageOptions, nicheOptions } from "@/config/profile-options"
import { MIN_PAY_PER_CREATOR_PAISE } from "@/config/platform-settings"
import { campaignPayPaise } from "@/features/campaigns/campaign-schema"
import { formatPaise } from "@/lib/money"
import { selectedIds } from "@/lib/option-schema"
import type { CampaignFieldsProps } from "@/features/brand/types"

export function CampaignAudienceStep(props: CampaignFieldsProps) {
  const { values, errors, setField } = props
  const payouts =
    campaignPayPaise(Math.max(values.pay_per_creator_rupees, 0)) *
    Math.max(values.spots_total, 0)
  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <CampaignNumberField
          {...props}
          field="spots_total"
          label="Creator spots"
        />
        <CampaignNumberField
          {...props}
          field="pay_per_creator_rupees"
          label="Pay per creator (₹)"
          hint={`Minimum ${formatPaise(MIN_PAY_PER_CREATOR_PAISE)} per creator`}
        />
        <CampaignNumberField
          {...props}
          field="min_followers"
          label="Minimum followers"
        />
      </div>
      <p className="rounded-2xl bg-hive-lime/10 p-3 text-sm text-hive-lime">
        Creator payouts = pay × spots: {formatPaise(payouts)}
      </p>
      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
        <FormField fill label={<>Required niches<MissingMark missing={errors} field="required_niches" /></>}>
          <MultiSelect
            spread
            options={nicheOptions}
            value={values.required_niches}
            onChange={(value) =>
              setField("required_niches", selectedIds(nicheOptions, value))
            }
          />
        </FormField>
        <FormField fill label={<>Required languages<MissingMark missing={errors} field="required_languages" /></>}>
          <MultiSelect
            spread
            options={languageOptions}
            value={values.required_languages}
            onChange={(value) =>
              setField("required_languages", selectedIds(languageOptions, value))
            }
          />
        </FormField>
      </div>
    </div>
  )
}
