"use client"

/** Labeled text/number/date input used by filters and mock forms. */
import { useId, type InputHTMLAttributes, type ReactNode } from "react"
import { glassField } from "@/components/shared/glass"
import { FormField } from "@/components/shared/form-field"

export function TextInput({
  label,
  error,
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: ReactNode
  error?: string
  hint?: string
}) {
  const id = useId()
  return (
    <FormField label={label} id={id} hint={hint} error={error}>
      <input
        {...props}
        id={id}
        className={`${glassField} ${props.className ?? ""}`}
      />
    </FormField>
  )
}
