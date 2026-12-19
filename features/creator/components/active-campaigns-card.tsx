/** Preview of enrolled campaigns and required work. */

import { dashboardPreview } from "@/config/dashboard-preview"
import { routes } from "@/config/routes"
import Link from "next/link"
import { ActiveCampaignsPanel } from "@/components/shared/active-campaigns-panel"
import type { CreatorHome } from "@/features/creator/types"

/** Totals include all campaigns, while the dashboard shows only a few. */
export function ActiveCampaignsCard({
  campaigns,
  paymentsEnabled,
}: {
  campaigns: CreatorHome["activeCampaigns"]
  paymentsEnabled: boolean
}) {
  return (
    <ActiveCampaignsPanel
      count={campaigns.length}
      href={`${routes.creatorCampaigns}?tab=active`}
      numbered
      className="neo-cream"
      empty={
        <p className="text-sm text-white/70">
          No active campaigns yet. Your enrolled campaigns will appear here.
        </p>
      }
    >
      {campaigns.slice(0, dashboardPreview.campaigns).map((campaign) => (
        <li
          key={campaign.id}
          className="list-inside rounded-2xl border border-white/15 bg-white/5 p-4 text-sm marker:font-semibold marker:text-hive-lime"
        >
          <Link
            href={campaign.href}
            prefetch={true}
            className="font-semibold break-words hover:underline"
          >
            {campaign.title}
          </Link>
          <div className="mt-2 flex flex-wrap items-start justify-between gap-2">
            <p className="min-w-0 break-words text-white/70">
              {campaign.brandName}
            </p>
            <p className="font-semibold text-hive-lime">
              {campaign.payLabel}{" "}
              {paymentsEnabled ? (
                <span className="text-xs font-normal text-white/60">
                  after platform fee
                </span>
              ) : null}
            </p>
          </div>
          <p className="mt-3 line-clamp-2 break-words text-white/75">
            <span className="font-medium text-white">Deliverables: </span>
            {campaign.deliverables}
          </p>
        </li>
      ))}
    </ActiveCampaignsPanel>
  )
}
