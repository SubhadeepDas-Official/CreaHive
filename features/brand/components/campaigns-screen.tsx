"use client"

/** The navbar selects this view; closed campaigns remain included with completed work. */
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { limeButton } from "@/components/shared/glass"
import { CampaignRow } from "@/features/brand/components/campaign-row"
import { usePageParam } from "@/components/layout/use-page-param"
import { brandCampaignsFor } from "@/features/brand/campaign-views"
import { brandCampaignGrid } from "@/features/brand/constants"
import { brandCampaignNavigation } from "@/config/dashboard-navigation"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { routes } from "@/config/routes"
import type { BrandData } from "@/features/brand/types"

export function BrandCampaignsScreen({
  data,
  initialTab = "draft",
}: {
  data: BrandData
  initialTab?: string
}) {
  const { href } = useBrandUI()
  const tab = usePageParam("tab") ?? initialTab
  const selected =
    brandCampaignNavigation.find((item) => item.id === tab) ??
    brandCampaignNavigation[0]
  const visible = brandCampaignsFor(data, selected.id).sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)
  )
  return (
    <div className="grid gap-4">
      <PageHeader
        title="Campaigns"
        subtitle={`${selected.label} · ${visible.length} ${visible.length === 1 ? "campaign" : "campaigns"}`}
        action={
          <Link
            prefetch={true}
            href={href(routes.brandCampaignNew)}
            className={limeButton}
          >
            New campaign
          </Link>
        }
      />
      {tab === "completed" && (
        <p className="text-xs text-white/60">
          Includes closed campaigns that are finishing delivery or review.
        </p>
      )}
      {visible.length ? (
        <div className={brandCampaignGrid}>
          {visible.map((campaign) => (
            <CampaignRow
              key={campaign.id}
              compact
              campaignView={selected.id}
              campaign={campaign}
              applicants={
                data.memberships.filter(
                  (item) =>
                    item.campaignId === campaign.id && item.status === "applied"
                ).length
              }
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No campaigns in this view"
          body="Create a draft or choose another view under Campaigns in the navbar."
        />
      )}
    </div>
  )
}
