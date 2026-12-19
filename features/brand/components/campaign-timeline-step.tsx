"use client"

/** The date input is explicitly IST, with UTC conversion only at validation. */
import { MissingMark } from "@/components/shared/required-mark"
import { TextInput } from "@/components/shared/text-input"
import { CampaignNumberField } from "@/features/brand/components/campaign-number-field"
import { FundingSummary } from "@/components/shared/funding-summary"
import { campaignFunding } from "@/lib/platform-fees"
import { campaignPayPaise } from "@/features/campaigns/campaign-schema"
import type { CampaignFieldsProps } from "@/features/brand/types"

export function CampaignTimelineStep(props: CampaignFieldsProps) {
  const { values, errors, setField } = props
  return (
    <div className="grid min-h-0 content-start gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <TextInput
          label={<>Apply deadline (IST)<MissingMark missing={errors} field="apply_deadline" /></>}
          type="datetime-local"
          value={values.apply_deadline}
          onChange={(event) => setField("apply_deadline", event.target.value)}
          hint="All dates on this form use India Standard Time (UTC+05:30)."
        />
      </div>
      <div className="grid gap-3 sm:col-span-2 sm:grid-cols-3">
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
        <div className="sm:col-span-2">
          <FundingSummary
            funds={campaignFunding(
              campaignPayPaise(values.pay_per_creator_rupees),
              values.spots_total
            )}
          />
        </div>
      ) : null}
    </div>
  )
}
