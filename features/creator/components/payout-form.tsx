"use client"

import { useState } from "react"
import { glassField, limeButton } from "@/components/shared/glass"
import { payoutSchema } from "@/features/creator/schemas"
import { useDemoForm } from "@/features/creator/components/use-demo-form"

/** UPI or bank details. Checked in the browser and not saved. */

export function PayoutForm() {
  const submitDemo = useDemoForm()
  const [method, setMethod] = useState<"upi" | "bank">("upi")
  const [upi, setUpi] = useState("")
  const [account, setAccount] = useState("")
  const [ifsc, setIfsc] = useState("")
  const [error, setError] = useState("")

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const value = method === "upi" ? { method, upi_id: upi } : { method, account_number: account, ifsc }
    setError(submitDemo(payoutSchema, value) ?? "")
  }

  return (
    <form className="grid gap-3" onSubmit={submit}>
      <div className="grid grid-cols-2 gap-2">
        <MethodButton selected={method === "upi"} onClick={() => setMethod("upi")}>
          UPI
        </MethodButton>
        <MethodButton selected={method === "bank"} onClick={() => setMethod("bank")}>
          Bank
        </MethodButton>
      </div>
      {method === "upi" ? (
        <input value={upi} onChange={(event) => setUpi(event.target.value)} placeholder="name@bank" aria-label="UPI id" className={glassField} />
      ) : (
        <>
          <input value={account} onChange={(event) => setAccount(event.target.value)} placeholder="Account number" aria-label="Account number" className={glassField} />
          <input value={ifsc} onChange={(event) => setIfsc(event.target.value)} placeholder="IFSC" aria-label="IFSC" className={glassField} />
        </>
      )}
      {error ? <p className="text-sm text-rose-200">{error}</p> : null}
      <button type="submit" className={limeButton}>
        Save payout details
      </button>
    </form>
  )
}

function MethodButton({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={selected ? "h-11 rounded-full bg-hive-lime text-sm font-semibold text-zinc-950" : "h-11 rounded-full border border-white/35 text-sm text-white"}
    >
      {children}
    </button>
  )
}
