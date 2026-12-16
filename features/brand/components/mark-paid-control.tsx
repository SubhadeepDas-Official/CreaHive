"use client"

/** The brand records a direct payment. The first note is kept if they click again. */
import { useState } from "react"
import { glassField, limeButton } from "@/components/shared/glass"
import { markCreatorPaid } from "@/features/campaigns/actions"
import { useSavedAction } from "@/features/brand/components/use-saved-action"

export function MarkPaidControl({
  campaignId,
  creatorId,
  marked,
}: {
  campaignId: string
  creatorId: string
  marked: boolean
}) {
  const [note, setNote] = useState("")
  const { pending, run } = useSavedAction()
  if (marked) return <p className="text-sm text-white/75">Waiting for the creator to confirm.</p>
  return (
    <form
      className="grid gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        void run(() => markCreatorPaid(campaignId, creatorId, note))
      }}
    >
      <input
        value={note}
        onChange={(event) => setNote(event.target.value)}
        maxLength={200}
        aria-label="Payment note"
        placeholder="Reference note, optional"
        className={glassField}
      />
      <button type="submit" className={`${limeButton} justify-self-start`} disabled={pending}>
        Mark as paid
      </button>
    </form>
  )
}
