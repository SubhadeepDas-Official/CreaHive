/** Compact campaign tiles in the same grid as brand Explore. */

import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { glassPanel, limeButton } from "@/components/shared/glass"
import { exploreGrid } from "@/features/creator/constants"
import type { ExploreCampaign } from "@/features/creator/types"

export function ExploreCampaigns({ campaigns }: { campaigns: ExploreCampaign[] }) {
  if (campaigns.length === 0) {
    return <EmptyState title="No campaigns match" body="Try another niche, language, or pay range." />
  }
  return (
    <div className={exploreGrid}>
      {campaigns.map((campaign) => (
        <CampaignTile key={campaign.id} campaign={campaign} />
      ))}
    </div>
  )
}

function CampaignTile({ campaign }: { campaign: ExploreCampaign }) {
  const niches = campaign.nicheLabels.join(" · ")
  return (
    <article aria-label={campaign.title} className={`flex min-w-0 flex-col gap-2 p-3 ${glassPanel}`}>
      <Link href={campaign.href} prefetch={true} className="flex min-w-0 items-center gap-2 text-left">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15 text-sm font-semibold">{campaign.initials}</span>
        <span className="min-w-0">
          <span title={campaign.title} className="block truncate text-sm font-semibold">{campaign.title}</span>
          <span title={campaign.brandName} className="block truncate text-xs text-white/65">{campaign.brandName}</span>
        </span>
      </Link>
      <p className="text-xs font-semibold text-hive-lime">{campaign.payLabel}</p>
      <p title={niches} className="line-clamp-1 text-xs text-white/80">{niches}</p>
      <p className="truncate text-xs text-white/60">{campaign.spotsLabel} · Apply by {campaign.deadlineLabel}</p>
      {campaign.reason ? <p className="text-xs text-white/80">{campaign.reason}</p> : null}
      <div className="mt-auto pt-1">
        {campaign.eligible ? (
          <Link href={campaign.href} prefetch={true} className={`${limeButton} w-full`} style={{ fontSize: 12, paddingInline: 12 }}>
            View campaign
          </Link>
        ) : (
          <button type="button" className="h-11 w-full rounded-full bg-white/10 text-sm font-semibold text-white/50" disabled>
            Apply
          </button>
        )}
      </div>
    </article>
  )
}
