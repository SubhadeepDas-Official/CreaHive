"use client"

import { useState } from "react"
import Link from "next/link"
import { MAX_CAMPAIGN_NOTE_LENGTH } from "@/config/platform-settings"
import { glassField, glassPanel, ghostButton, limeButton } from "@/components/shared/glass"
import { campaignNoteSchema } from "@/features/creator/schemas"
import { useDemoForm } from "@/features/creator/components/use-demo-form"
import { useDemoToast } from "@/features/creator/components/demo-toast"
import { DEMO_TOAST } from "@/features/creator/constants"
import type { CampaignDetail } from "@/features/creator/types"

/** Apply, accept, decline, or withdraw. The click does not save yet. */

export function ApplyPanel({ apply }: { apply: CampaignDetail["apply"] }) {
  const submitDemo = useDemoForm()
  const toast = useDemoToast()
  const [note, setNote] = useState("")
  const [error, setError] = useState("")

  if (apply.kind === "member") {
    return (
      <aside className={`grid gap-3 p-4 ${glassPanel}`}>
        <p className="text-sm text-white/70">Your status</p>
        <p className="text-lg font-semibold">{apply.statusLabel}</p>
        <Link href={apply.workspaceHref} className={limeButton}>
          Open workspace
        </Link>
      </aside>
    )
  }

  if (apply.kind === "invited") {
    return (
      <aside className={`grid gap-3 p-4 ${glassPanel}`}>
        <p className="text-lg font-semibold">You are invited</p>
        <button type="button" className={limeButton} onClick={() => toast(DEMO_TOAST)}>
          Accept
        </button>
        <button type="button" className={ghostButton} onClick={() => toast(DEMO_TOAST)}>
          Decline
        </button>
      </aside>
    )
  }

  if (apply.kind === "applied") {
    return (
      <aside className={`grid gap-3 p-4 ${glassPanel}`}>
        <p className="text-lg font-semibold">Application sent</p>
        {apply.note ? <p className="text-sm text-white/75">{apply.note}</p> : null}
        <button type="button" className={ghostButton} onClick={() => toast(DEMO_TOAST)}>
          Withdraw
        </button>
      </aside>
    )
  }

  return (
    <aside className={`grid gap-3 p-4 ${glassPanel}`}>
      <p className="text-lg font-semibold">{apply.eligible ? "Apply" : "Not a match"}</p>
      {apply.reason ? <p className="text-sm text-white/80">{apply.reason}</p> : null}
      <form
        className="grid gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          setError(submitDemo(campaignNoteSchema, note) ?? "")
        }}
      >
        <label className="text-xs text-white/70" htmlFor="apply-note">
          Note, optional
        </label>
        <textarea
          id="apply-note"
          value={note}
          maxLength={MAX_CAMPAIGN_NOTE_LENGTH}
          disabled={!apply.eligible}
          rows={4}
          className={`${glassField} h-auto rounded-3xl py-3`}
          onChange={(event) => setNote(event.target.value)}
        />
        <p className="text-right text-xs text-white/55">
          {note.length}/{MAX_CAMPAIGN_NOTE_LENGTH}
        </p>
        {error ? <p className="text-sm text-rose-200">{error}</p> : null}
        <button type="submit" className={limeButton} disabled={!apply.eligible}>
          Apply
        </button>
      </form>
    </aside>
  )
}
