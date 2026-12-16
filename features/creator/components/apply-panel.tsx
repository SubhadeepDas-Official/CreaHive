"use client"

/** Apply, accept, decline, or withdraw. The choice is saved and the campaign moves to the matching list. */

import { useState } from "react"
import Link from "next/link"
import { MAX_CAMPAIGN_NOTE_LENGTH } from "@/config/platform-settings"
import { glassField, glassPanel, ghostButton, limeButton } from "@/components/shared/glass"
import { campaignNoteSchema } from "@/features/creator/schemas"
import {
  changeMembership,
  savedMembership,
  type MembershipCard,
} from "@/features/creator/membership-store"
import { campaignCreatorStatusLabels } from "@/features/campaigns/campaign-status"
import { routes } from "@/config/routes"
import type { CampaignDetail } from "@/features/creator/types"

/** The brief's action box. */
export function ApplyPanel({
  campaign,
  apply,
}: {
  campaign: MembershipCard
  apply: CampaignDetail["apply"]
}) {
  return <ApplyBox campaign={campaign} apply={apply} />
}

function ApplyBox({
  campaign,
  apply,
}: {
  campaign: MembershipCard
  apply: CampaignDetail["apply"]
}) {
  const [panel, setPanel] = useState(() => {
    const saved = savedMembership(campaign.id)
    return saved ? panelFromSaved(saved.status, saved.note, campaign.id) : apply
  })
  const [note, setNote] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

  async function choose(next: "accepted" | "declined" | "withdrawn" | "applied", applicationNote?: string) {
    setPending(true)
    setError("")
    const result = await changeMembership({ card: campaign, next, note: applicationNote })
    setPending(false)
    if (!result.ok) {
      setError(result.message)
      return
    }
    setPanel(panelFromSaved(next, applicationNote ?? null, campaign.id))
  }

  if (panel.kind === "member") {
    return (
      <aside className={`grid gap-3 p-4 ${glassPanel}`}>
        <p className="text-sm text-white/70">Your status</p>
        <p className="text-lg font-semibold">{panel.statusLabel}</p>
        <Link href={panel.workspaceHref} prefetch={true} className={limeButton}>
          Open workspace
        </Link>
      </aside>
    )
  }

  if (panel.kind === "invited") {
    return (
      <aside className={`grid gap-3 p-4 ${glassPanel}`}>
        <p className="text-lg font-semibold">You are invited</p>
        {error ? <p className="text-sm text-rose-200">{error}</p> : null}
        <button type="button" className={limeButton} disabled={pending} onClick={() => choose("accepted")}>
          Accept
        </button>
        <button type="button" className={ghostButton} disabled={pending} onClick={() => choose("declined")}>
          Decline
        </button>
      </aside>
    )
  }

  if (panel.kind === "applied") {
    return (
      <aside className={`grid gap-3 p-4 ${glassPanel}`}>
        <p className="text-lg font-semibold">Application sent</p>
        {panel.note ? <p className="text-sm text-white/75">{panel.note}</p> : null}
        {error ? <p className="text-sm text-rose-200">{error}</p> : null}
        <button type="button" className={ghostButton} disabled={pending} onClick={() => choose("withdrawn")}>
          Withdraw
        </button>
      </aside>
    )
  }

  return (
    <aside className={`grid gap-3 p-4 ${glassPanel}`}>
      <p className="text-lg font-semibold">{panel.eligible ? "Apply" : "Not a match"}</p>
      {panel.reason ? <p className="text-sm text-white/80">{panel.reason}</p> : null}
      <form
        className="grid gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          const parsed = campaignNoteSchema.safeParse(note)
          if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? "Check the note and try again.")
            return
          }
          void choose("applied", parsed.data)
        }}
      >
        <label className="text-xs text-white/70" htmlFor="apply-note">
          Note, optional
        </label>
        <textarea
          id="apply-note"
          value={note}
          maxLength={MAX_CAMPAIGN_NOTE_LENGTH}
          disabled={!panel.eligible || pending}
          rows={4}
          className={`${glassField} h-auto rounded-3xl py-3`}
          onChange={(event) => setNote(event.target.value)}
        />
        <p className="text-right text-xs text-white/55">
          {note.length}/{MAX_CAMPAIGN_NOTE_LENGTH}
        </p>
        {error ? <p className="text-sm text-rose-200">{error}</p> : null}
        <button type="submit" className={limeButton} disabled={!panel.eligible || pending}>
          Apply
        </button>
      </form>
    </aside>
  )
}

function panelFromSaved(
  status: "accepted" | "declined" | "withdrawn" | "applied" | string,
  note: string | null,
  campaignId: string,
): CampaignDetail["apply"] {
  if (status === "invited") return { kind: "invited" }
  if (status === "applied") return { kind: "applied", note }
  return {
    kind: "member",
    statusLabel: isKnownStatus(status) ? campaignCreatorStatusLabels[status] : "Updated",
    workspaceHref: routes.creatorWorkspace(campaignId),
  }
}

function isKnownStatus(status: string): status is keyof typeof campaignCreatorStatusLabels {
  return status in campaignCreatorStatusLabels
}
