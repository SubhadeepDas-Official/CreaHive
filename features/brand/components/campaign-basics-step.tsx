"use client"

/** Basics counters use the limits exported by the existing campaign schema. */
import { CountedField } from "@/components/shared/counted-field"
import { FormField } from "@/components/shared/form-field"
import { MissingMark } from "@/components/shared/required-mark"
import { FilterSelect } from "@/components/shared/filter-select"
import { usageRightsOptions } from "@/config/profile-options"
import { campaignFieldLimits } from "@/features/campaigns/campaign-schema"
import type { CampaignFieldsProps } from "@/features/brand/types"

export function CampaignBasicsStep({
  values,
  errors,
  setField,
}: CampaignFieldsProps) {
  function field(
    key: "title" | "brief" | "deliverables" | "dos_and_donts",
    label: string,
    multiline: boolean,
    fill = false,
  ) {
    return (
      <FormField
        key={key}
        fill={fill}
        label={
          <>
            {label}
            {key === "dos_and_donts" ? null : <MissingMark missing={errors} field={key} />}
          </>
        }
        id={`campaign-${key}`}
      >
        <CountedField
          id={`campaign-${key}`}
          placeholder={label}
          value={values[key] ?? ""}
          max={campaignFieldLimits[key]}
          multiline={multiline}
          fill={fill}
          onChange={(value) => setField(key, value)}
        />
      </FormField>
    )
  }
  return (
    <div className="grid h-full min-h-0 content-start gap-3 sm:grid-cols-2 sm:content-stretch">
      <div className="grid min-h-0 gap-3 sm:h-full sm:grid-rows-[auto_minmax(0,1fr)]">
        {field("title", "Campaign title", false)}
        {field("brief", "Brief", true, true)}
      </div>
      <div className="grid min-h-0 gap-3 sm:h-full sm:grid-rows-[minmax(0,1fr)_minmax(0,1fr)_auto_auto]">
        {field("deliverables", "Deliverables", true, true)}
        {field("dos_and_donts", "Do's and don'ts (optional)", true, true)}
        <FilterSelect
          label={<>Usage rights<MissingMark missing={errors} field="usage_rights" /></>}
          value={values.usage_rights}
          onChange={(value) =>
            setField(
              "usage_rights",
              value as CampaignFieldsProps["values"]["usage_rights"]
            )
          }
          options={usageRightsOptions}
          any={false}
        />
        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={values.product_provided}
            onChange={(event) =>
              setField("product_provided", event.target.checked)
            }
            className="size-4 accent-[#c6f135]"
          />
          We will ship the product to creators
        </label>
      </div>
    </div>
  )
}
