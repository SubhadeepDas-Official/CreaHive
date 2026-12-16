"use client"

/** Labeled select accepts existing config options instead of owning option lists. */
import { useId } from "react"
import { glassField } from "@/components/shared/glass"
import { FormField } from "@/components/shared/form-field"

export function FilterSelect({
  label,
  value,
  onChange,
  options,
  any = true,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly { id: string; label: string }[]
  any?: boolean
}) {
  const id = useId()
  return (
    <FormField label={label} id={id}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={glassField}
      >
        {any && <option value="any">Any {label.toLowerCase()}</option>}
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </FormField>
  )
}
