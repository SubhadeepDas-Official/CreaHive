"use client"

/** Basics counters use the limits exported by the existing campaign schema. */
import { CountedField } from "@/components/shared/counted-field"
import { FormField } from "@/components/shared/form-field"
import { FilterSelect } from "@/components/shared/filter-select"
import { usageRightsOptions } from "@/config/profile-options"
import { campaignFieldLimits } from "@/features/campaigns/campaign-schema"
import type { CampaignFieldsProps } from "@/features/brand/types"

export function CampaignBasicsStep({
  values,
  errors,
  setField,
}: CampaignFieldsProps) {
  return (
    <>
      {(
        [
          ["title", "Campaign title", false],
          ["brief", "Brief", true],
          ["deliverables", "Deliverables", true],
          ["dos_and_donts", "Do's and don'ts (optional)", true],
        ] as const
      ).map(([key, label, multiline]) => (
        <FormField
          key={key}
          label={label}
          id={`campaign-${key}`}
          error={errors[key]}
        >
          <CountedField
            id={`campaign-${key}`}
            placeholder={label}
            value={values[key] ?? ""}
            max={campaignFieldLimits[key]}
            multiline={multiline}
            onChange={(value) => setField(key, value)}
          />
        </FormField>
      ))}
      <FilterSelect
        label="Usage rights"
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
    </>
  )
}
