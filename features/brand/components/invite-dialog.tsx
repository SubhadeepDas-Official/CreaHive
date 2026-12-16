"use client"

/** Only live campaigns with free spots can be selected; eligibility is checked per campaign. */
import { useId, useState } from "react"
import { Dialog } from "@/components/shared/dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { limeButton } from "@/components/shared/glass"
import { inviteCreator } from "@/features/campaigns/actions"
import { useSavedAction } from "@/features/brand/components/use-saved-action"
import { eligibilityReason } from "@/lib/campaign-eligibility"
import { formatPaise } from "@/lib/money"
import type { BrandCreator } from "@/features/brand/types"
import type { CampaignRecord } from "@/features/campaigns/types"

export function InviteDialog({
  creator,
  campaigns,
  onClose,
}: {
  creator: BrandCreator | null
  campaigns: CampaignRecord[]
  onClose: () => void
}) {
  const [selected, setSelected] = useState("")
  const { pending, run } = useSavedAction()
  const name = useId()
  const available = campaigns.filter(
    (item) => item.status === "live" && item.spots_held < item.spots_total
  )
  const campaign = available.find((item) => item.id === selected)
  const eligible =
    !!creator && !!campaign && !eligibilityReason(campaign, creator)
  return (
    <Dialog
      open={!!creator}
      title={`Invite ${creator?.display_name ?? "creator"}`}
      onClose={() => {
        setSelected("")
        onClose()
      }}
    >
      <div className="grid gap-4">
        {available.length && creator ? (
          <fieldset className="grid gap-3">
            <legend className="mb-2 text-sm text-white/70">
              Choose a live campaign with spots remaining
            </legend>
            {available.map((item) => {
              const reason = eligibilityReason(item, creator)
              return (
                <label
                  key={item.id}
                  className="flex items-start gap-3 rounded-2xl border border-white/20 p-3"
                >
                  <input
                    type="radio"
                    name={name}
                    checked={selected === item.id}
                    disabled={!!reason}
                    onChange={() => setSelected(item.id)}
                    className="mt-1 accent-[#c6f135]"
                  />
                  <span className="grid gap-1 text-sm">
                    <span className="font-semibold">{item.title}</span>
                    <span className="text-white/65">
                      {formatPaise(item.pay_per_creator_paise)} ·{" "}
                      {item.spots_total - item.spots_held} spots left
                    </span>
                    <span
                      className={reason ? "text-rose-200" : "text-hive-lime"}
                    >
                      {reason ?? "Eligible"}
                    </span>
                  </span>
                </label>
              )
            })}
          </fieldset>
        ) : (
          <EmptyState
            title="No campaigns available"
            body="You need a live campaign with spots left to invite a creator."
          />
        )}
        <button
          type="button"
          disabled={!eligible || pending || !creator}
          className={limeButton}
          onClick={() => {
            if (!creator) return
            void run(() => inviteCreator(selected, creator.id)).then((saved) => {
              if (!saved) return
              setSelected("")
              onClose()
            })
          }}
        >
          Send invite
        </button>
      </div>
    </Dialog>
  )
}
