"use client"

/** The creator confirms a direct payment, or sends a problem note to Creahive. */
import { useState } from "react"
import { useRouter } from "next/navigation"
import { glassField, ghostButton, limeButton } from "@/components/shared/glass"
import { useDemoToast } from "@/components/shared/demo-toast"
import { confirmPaymentReceived, reportPaymentProblem } from "@/features/campaigns/actions"

export function PaymentConfirm({ campaignId }: { campaignId: string }) {
  const [note, setNote] = useState("")
  const [reporting, setReporting] = useState(false)
  const [pending, setPending] = useState(false)
  const toast = useDemoToast()
  const router = useRouter()
  async function run(action: () => Promise<{ ok: boolean; message: string }>) {
    if (pending) return
    setPending(true)
    try {
      const result = await action()
      toast(result.message)
      if (result.ok) router.refresh()
    } catch {
      toast("That could not be saved. Try again.")
    } finally {
      setPending(false)
    }
  }
  return (
    <div className="grid gap-2">
      <button
        type="button"
        className={`${limeButton} justify-self-start`}
        disabled={pending}
        onClick={() => void run(() => confirmPaymentReceived(campaignId))}
      >
        Confirm payment received
      </button>
      {reporting ? (
        <form
          className="grid gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            void run(() => reportPaymentProblem(campaignId, note))
          }}
        >
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={1000}
            rows={3}
            aria-label="Payment problem"
            placeholder="What went wrong?"
            className={`${glassField} h-auto rounded-3xl py-3`}
          />
          <button type="submit" className={`${ghostButton} justify-self-start`} disabled={pending}>
            Send report
          </button>
        </form>
      ) : (
        <button type="button" className={`${ghostButton} justify-self-start`} onClick={() => setReporting(true)}>
          Report a problem
        </button>
      )}
    </div>
  )
}
