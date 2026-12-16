"use client"

/** Asks Creahive to look at a payment the brand has not marked. */
import { useState } from "react"
import { useRouter } from "next/navigation"
import { glassField, ghostButton } from "@/components/shared/glass"
import { useDemoToast } from "@/components/shared/demo-toast"
import { reportNonPayment } from "@/features/campaigns/actions"

export function NonPaymentReport({ campaignId }: { campaignId: string }) {
  const [note, setNote] = useState("")
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const toast = useDemoToast()
  const router = useRouter()

  async function send() {
    if (pending) return
    setPending(true)
    try {
      const result = await reportNonPayment(campaignId, note)
      toast(result.message)
      if (result.ok) router.refresh()
    } catch {
      toast("That could not be saved. Try again.")
    } finally {
      setPending(false)
    }
  }

  if (!open) {
    return (
      <button type="button" className={`${ghostButton} justify-self-start`} onClick={() => setOpen(true)}>
        Report non-payment
      </button>
    )
  }

  return (
    <form
      className="grid gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        void send()
      }}
    >
      <textarea
        value={note}
        onChange={(event) => setNote(event.target.value)}
        maxLength={1000}
        rows={3}
        required
        aria-label="Non-payment report"
        placeholder="What is still unpaid?"
        className={`${glassField} h-auto rounded-3xl py-3`}
      />
      <button type="submit" className={`${ghostButton} justify-self-start`} disabled={pending}>
        Send report
      </button>
    </form>
  )
}
