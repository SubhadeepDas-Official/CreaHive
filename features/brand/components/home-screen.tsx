"use client"

/** Brand priorities are derived from the same mock campaign and membership records. */
import { dashboardPreview } from "@/config/dashboard-preview"
import Link from "next/link"
import { ActiveCampaignsPanel } from "@/components/shared/active-campaigns-panel"
import { BrandRecentActivity } from "@/features/brand/components/recent-activity"
import { BrandHomeActions } from "@/features/brand/components/home-actions"
import { SubmissionsToReview } from "@/features/brand/components/submissions-to-review"
import { BrandFinancialSummary } from "@/features/brand/components/financial-summary"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { limeButton } from "@/components/shared/glass"
import { CampaignRow } from "@/features/brand/components/campaign-row"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { routes } from "@/config/routes"
import type { BrandData } from "@/features/brand/types"

export function BrandHomeScreen({ data }: { data: BrandData }) {
  const { href } = useBrandUI()
  const active = data.campaigns.filter((item) => item.status === "live")
  const create = (
    <Link
      href={href(routes.brandCampaignNew)}
      prefetch={true}
      className={limeButton}
    >
      New campaign
    </Link>
  )
  return (
    <div className="grid gap-5">
      <PageHeader
        title={`Welcome, ${data.brand.brand_name}`}
        subtitle="Your campaigns, creators, and next steps."
        action={create}
      />
      <BrandFinancialSummary data={data} />
      <div className="grid gap-4 lg:grid-cols-2">
        <ActiveCampaignsPanel
          count={active.length}
          href={`${href(routes.brandCampaigns)}?tab=live`}
          empty={
            <EmptyState
              title="No active campaigns"
              body="Publish and fund a draft to get started."
            />
          }
        >
          {active.slice(0, dashboardPreview.campaigns).map((campaign) => (
            <li key={campaign.id} className="min-w-0">
              <CampaignRow
                compact
                campaign={campaign}
                applicants={
                  data.memberships.filter(
                    (item) =>
                      item.campaignId === campaign.id &&
                      item.status === "applied"
                  ).length
                }
              />
            </li>
          ))}
        </ActiveCampaignsPanel>
        <SubmissionsToReview data={data} />
      </div>
      {data.campaigns.length === 0 ? (
        <>
          <EmptyState
            title="Create your first campaign"
            body="Tell creators what you need and set a fixed pay per creator."
          />
          {create}
        </>
      ) : (
        <div className="grid items-stretch gap-4 lg:grid-cols-2">
          <BrandHomeActions data={data} />
          <BrandRecentActivity data={data} />
        </div>
      )}
    </div>
  )
}
