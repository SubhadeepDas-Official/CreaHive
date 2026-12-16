"use client"

/** Billing details for the signed-in brand. */
import { useState } from "react"
import { TextInput } from "@/components/shared/text-input"
import { glassPanel, limeButton } from "@/components/shared/glass"
import { billingSchema } from "@/features/brand/schemas"
import type { BrandBillingDetails } from "@/features/brand/types"

export function BillingForm({ company, initial, save }: {
  company: string
  initial?: BrandBillingDetails | null
  save?: (input: unknown) => Promise<{ ok: boolean; message: string }>
}) {
  const [values, setValues] = useState({ company: initial?.company || company, gst: initial?.gst ?? "", address: initial?.address ?? "" })
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  return (
    <form
      noValidate
      className={`grid gap-4 p-5 ${glassPanel}`}
      onSubmit={(event) => {
        event.preventDefault()
        const parsed = billingSchema.safeParse(values)
        if (!parsed.success || !save) {
          setError(parsed.success ? "Sign in to save billing details." : parsed.error.issues[0]?.message ?? "Check the billing form.")
          return
        }
        void save(parsed.data).then((result) => {
          setError(result.ok ? "" : result.message)
          setNotice(result.ok ? result.message : "")
        })
      }}
    >
      <h2 className="text-lg font-semibold">Billing details</h2>
      <TextInput
        label="Company name"
        value={values.company}
        onChange={(event) =>
          setValues({ ...values, company: event.target.value })
        }
        autoComplete="organization"
      />
      <TextInput
        label="GST number (optional)"
        value={values.gst}
        onChange={(event) =>
          setValues({ ...values, gst: event.target.value.toUpperCase() })
        }
        maxLength={15}
      />
      <TextInput
        label="Billing address"
        value={values.address}
        onChange={(event) =>
          setValues({ ...values, address: event.target.value })
        }
        autoComplete="street-address"
      />
      {error && (
        <p role="alert" className="text-sm text-rose-200">
          {error}
        </p>
      )}
      {notice ? <p role="status" className="text-sm">{notice}</p> : null}
      <button type="submit" className={`${limeButton} justify-self-start`}>
        Save billing details
      </button>
    </form>
  )
}
