/** A campaign tile. Ineligible campaigns show a disabled Apply button and the reason. */

import Link from "next/link"
import { glassPanel } from "@/components/shared/glass"
import { StatusBadge, type BadgeTone } from "@/components/shared/status-badge"

export function CampaignCard({
  href,
  title,
  brandName,
  initials,
  payLabel,
  spotsLabel,
  deadlineLabel,
  niches,
  eligible,
  reason,
  statusLabel,
  tone,
}: {
  href: string
  title: string
  brandName: string
  initials: string
  payLabel: string
  spotsLabel: string
  deadlineLabel: string
  niches: string[]
  eligible: boolean
  reason: string | null
  statusLabel?: string
  tone?: BadgeTone
}) {
  return (
    <article className={`flex h-full flex-col gap-3 p-4 ${glassPanel}`}>
      <Link href={href} className="flex flex-col gap-3">
        <span className="flex items-start justify-between gap-3">
          <span className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/15 text-sm font-semibold">
              {initials}
            </span>
            <span className="text-sm text-white/70">{brandName}</span>
          </span>
          {statusLabel ? <StatusBadge label={statusLabel} tone={tone} /> : null}
        </span>
        <span className="text-base font-semibold leading-snug">{title}</span>
        <span className="text-lg font-semibold text-hive-lime">{payLabel}</span>
        <span className="text-xs text-white/65">
          {spotsLabel} · Apply by {deadlineLabel}
        </span>
        <span className="flex flex-wrap gap-1.5">
          {niches.map((niche) => (
            <span key={niche} className="rounded-full bg-white/10 px-2 py-0.5 text-xs">
              {niche}
            </span>
          ))}
        </span>
        {reason ? <span className="text-sm text-white/80">{reason}</span> : null}
      </Link>
      {eligible ? null : (
        <button type="button" className="mt-auto h-10 rounded-full bg-white/10 text-sm font-semibold text-white/50" disabled>
          Apply
        </button>
      )}
    </article>
  )
}
