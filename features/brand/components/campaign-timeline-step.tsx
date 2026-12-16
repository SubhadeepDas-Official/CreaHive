"use client"

/** The date input is explicitly IST, with UTC conversion only at validation. */
import { TextInput } from "@/components/shared/text-input"
import { CampaignNumberField } from "@/features/brand/components/campaign-number-field"
import { FundingSummary } from "@/components/shared/funding-summary"
import { campaignFunding } from "@/lib/platform-fees"
import { campaignPayPaise } from "@/features/campaigns/campaign-schema"
import type { CampaignFieldsProps } from "@/features/brand/types"

export function CampaignTimelineStep(props: CampaignFieldsProps) {
  const { values, errors, setField } = props
  return (
    <>
      <TextInput
        label="Apply deadline (IST)"
        type="datetime-local"
        value={values.apply_deadline}
        onChange={(event) => setField("apply_deadline", event.target.value)}
        error={errors.apply_deadline}
        hint="All dates on this form use India Standard Time (UTC+05:30)."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <CampaignNumberField
          {...props}
          field="content_due_days"
          label="Days to deliver content"
        />
        <CampaignNumberField
          {...props}
          field="revision_rounds"
          label="Revision rounds"
        />
        <CampaignNumberField
          {...props}
          field="review_window_days"
          label="Review window (days)"
        />
      </div>
      {props.paymentsEnabled ? (
        <FundingSummary
          funds={campaignFunding(
            campaignPayPaise(values.pay_per_creator_rupees),
            values.spots_total
          )}
        />
      ) : null}
    </>
  )
}
