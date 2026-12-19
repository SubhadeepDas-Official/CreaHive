"use client"

/** Numeric inputs leave business limits to the existing campaign schema. */
import { MissingMark } from "@/components/shared/required-mark"
import { TextInput } from "@/components/shared/text-input"
import type { CampaignFieldsProps } from "@/features/brand/types"

type NumericField =
  | "spots_total"
  | "pay_per_creator_rupees"
  | "min_followers"
  | "content_due_days"
  | "revision_rounds"
  | "review_window_days"
export function CampaignNumberField({
  field,
  label,
  values,
  errors,
  setField,
  hint,
}: CampaignFieldsProps & {
  field: NumericField
  label: string
  hint?: string
}) {
  return (
    <TextInput
      label={<>{label}<MissingMark missing={errors} field={field} /></>}
      type="number"
      step={1}
      value={values[field]}
      onChange={(event) => setField(field, Number(event.target.value))}
      hint={hint}
    />
  )
}
