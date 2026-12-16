"use client"

import { useState } from "react"
import { glassField, limeButton } from "@/components/shared/glass"
import { payoutSchema } from "@/features/creator/schemas"
/** UPI or bank details. The full value is encrypted before it is stored. */

export function PayoutForm({ save, savedLast4 }: {
  save?: (input: unknown) => Promise<{ ok: boolean; message: string }>
  savedLast4?: string | null
}) {
  const [method, setMethod] = useState<"upi" | "bank">("upi")
  const [upi, setUpi] = useState("")
  const [account, setAccount] = useState("")
  const [ifsc, setIfsc] = useState("")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const value = method === "upi" ? { method, upi_id: upi } : { method, account_number: account, ifsc }
    const parsed = payoutSchema.safeParse(value)
    if (!parsed.success || !save) {
      setError(parsed.success ? "Sign in to save payout details." : parsed.error.issues[0]?.message ?? "Check the payout details.")
      return
    }
    void save(parsed.data).then((result) => {
      setError(result.ok ? "" : result.message)
      setNotice(result.ok ? result.message : "")
    })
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
      {savedLast4 ? <p className="text-sm text-white/70">Saved payout ending in {savedLast4}.</p> : null}
      {error ? <p className="text-sm text-rose-200">{error}</p> : null}
      {notice ? <p role="status" className="text-sm">{notice}</p> : null}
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
