"use client"

/** One small payment preview; creator-level details stay in the campaign workspace. */
import Link from "next/link"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { formatPaise } from "@/lib/money"
import { routes } from "@/config/routes"
import type {
  BrandPendingCampaign,
  BrandPendingStage,
} from "@/features/brand/types"

export function PendingCampaignGroup({
  group,
  stage,
  paymentsEnabled,
}: {
  group: BrandPendingCampaign
  stage: BrandPendingStage
  paymentsEnabled: boolean
}) {
  const { href } = useBrandUI()
  const tab = stage === "ready" ? "payments" : "submissions"
  return (
    <Link
      href={`${href(routes.brandCampaign(group.campaign.id))}?tab=${tab}`}
      prefetch={true}
      className="grid gap-2 rounded-2xl border border-white/20 bg-white/5 p-3"
      aria-label={`${group.campaign.title} pending payouts`}
    >
      <span className="text-sm font-semibold">{group.campaign.title}</span>
      <span className="flex flex-wrap justify-between gap-2 text-sm">
        <span className="text-white/65">
          {group.items.length}{" "}
          {group.items.length === 1 ? "creator" : "creators"}
        </span>
        <span className="font-semibold text-hive-lime">
          {formatPaise(group.totalPaise)}
        </span>
      </span>
      <span className="line-clamp-2 text-xs text-white/65">
        {group.items
          .slice(0, 2)
          .map((item) => item.creatorName)
          .join(", ")}
        {group.items.length > 2 ? ` +${group.items.length - 2} more` : ""}
      </span>
      {paymentsEnabled ? (
        <span className="text-xs text-white/60">
          {group.campaign.funded_at ? "Campaign funded" : "Awaiting funding"}
        </span>
      ) : null}
    </Link>
  )
}
