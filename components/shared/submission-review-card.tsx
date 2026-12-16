"use client"

/** Review actions validate feedback but never approve or change a real submission. */
import { useState, type ReactNode } from "react"
import { CreatorIdentity } from "@/components/shared/creator-identity"
import { StatusBadge, type BadgeTone } from "@/components/shared/status-badge"
import { AutoApprovalCountdown } from "@/components/shared/auto-approval-countdown"
import { Dialog } from "@/components/shared/dialog"
import { CountedField } from "@/components/shared/counted-field"
import { glassPanel, ghostButton, limeButton } from "@/components/shared/glass"
import { messageSchema } from "@/lib/ui-schemas"
import { MESSAGE_MAX } from "@/config/dashboard-navigation"
import { formatKolkataDate } from "@/lib/format"

export function SubmissionReviewCard({
  name,
  photo,
  location,
  statusLabel,
  tone,
  roundsUsed,
  roundsAllowed,
  reviewDeadline,
  now,
  canReview,
  mediaNote,
  onApprove,
  onRevision,
  children,
}: {
  name: string
  photo: string
  location: string
  statusLabel: string
  tone: BadgeTone
  roundsUsed: number
  roundsAllowed: number
  reviewDeadline: string | null
  now: string
  canReview: boolean
  mediaNote?: string
  onApprove: () => void
  onRevision: (feedback: string) => void
  children?: ReactNode
}) {
  const [open, setOpen] = useState(false),
    [feedback, setFeedback] = useState(""),
    [error, setError] = useState("")
  function submit() {
    const result = messageSchema.safeParse({ body: feedback })
    if (!result.success) {
      setError("Add feedback before requesting a revision.")
      return
    }
    onRevision(result.data.body)
    setOpen(false)
    setFeedback("")
    setError("")
  }
  return (
    <article className={`grid min-w-0 gap-3 p-4 ${glassPanel}`}>
      <CreatorIdentity name={name} photo={photo} location={location} />
      <div>
        <StatusBadge label={statusLabel} tone={tone} />
      </div>
      {children}
      <div className="grid aspect-video place-items-center rounded-2xl border border-dashed border-white/25 bg-white/5 p-4 text-center text-sm text-white/65">
        {mediaNote ?? (reviewDeadline ? "Video submitted." : "Waiting for the creator to upload content")}
      </div>
      <p className="text-xs text-white/65">
        Revisions used: {roundsUsed}/{roundsAllowed}
      </p>
      {reviewDeadline && canReview && (
        <AutoApprovalCountdown deadline={reviewDeadline} now={now} />
      )}
      {reviewDeadline && !canReview && (
        <p className="text-xs text-white/60">
          Review deadline: {formatKolkataDate(reviewDeadline)} IST
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!canReview}
          onClick={onApprove}
          className={limeButton}
        >
          Approve
        </button>
        <button
          type="button"
          disabled={!canReview || roundsUsed >= roundsAllowed}
          onClick={() => setOpen(true)}
          className={ghostButton}
        >
          Request revision
        </button>
      </div>
      {roundsUsed >= roundsAllowed && (
        <p className="text-xs text-white/60">No revision rounds remain.</p>
      )}
      <Dialog
        open={open}
        title="Request a revision"
        onClose={() => setOpen(false)}
      >
        <div className="grid gap-3">
          <label htmlFor={`feedback-${name}`} className="text-sm">
            Feedback for {name} (required)
          </label>
          <CountedField
            id={`feedback-${name}`}
            placeholder="Explain what should change"
            value={feedback}
            onChange={setFeedback}
            max={MESSAGE_MAX}
            multiline
          />
          {error && (
            <p role="alert" className="text-sm text-rose-200">
              {error}
            </p>
          )}
          <button type="button" onClick={submit} className={limeButton}>
            Request revision
          </button>
        </div>
      </Dialog>
    </article>
  )
}
