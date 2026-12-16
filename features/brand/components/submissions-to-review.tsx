"use client"

/** Dashboard review summaries link directly to the full campaign review workspace. */
import { dashboardPreview } from "@/config/dashboard-preview"
import { DashboardViewAll } from "@/components/shared/dashboard-view-all"
import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { AutoApprovalCountdown } from "@/components/shared/auto-approval-countdown"
import { glassPanel } from "@/components/shared/glass"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { brandStatusLabel, brandTone } from "@/features/brand/presentation"
import { formatKolkataDate } from "@/lib/format"
import { routes } from "@/config/routes"
import type { BrandData } from "@/features/brand/types"

export function SubmissionsToReview({ data }: { data: BrandData }) {
  const { href } = useBrandUI()
  const submissions = data.memberships.filter(
    (item) => item.status === "submitted"
  )
  return (
    <section
      id="submissions-to-review"
      aria-labelledby="submissions-review-heading"
      className={`grid min-w-0 content-start scroll-mt-24 gap-3 p-4 ${glassPanel}`}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="submissions-review-heading" className="text-lg font-semibold">
          Submissions to review
        </h2>
        <span className="rounded-full bg-hive-lime px-3 py-1 text-sm font-semibold text-zinc-950">
          {submissions.length}
        </span>
      </div>
      {submissions.length ? (
        <div
          className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
          aria-label="Submissions waiting for review"
        >
          {submissions
            .slice(0, dashboardPreview.submissions)
            .map((membership) => {
              const campaign = data.campaigns.find(
                (item) => item.id === membership.campaignId
              )
              const creator = data.creators.find(
                (item) => item.id === membership.creatorId
              )
              if (!campaign || !creator) return null
              return (
                <Link
                  key={membership.id}
                  href={`${href(routes.brandCampaign(campaign.id))}?tab=submissions#submission-${encodeURIComponent(membership.id)}`}
                  prefetch={true}
                  aria-label={`Review ${creator.display_name}'s submission for ${campaign.title}`}
                  className={`flex min-w-0 flex-col items-start gap-2 p-4 focus-visible:outline-2 focus-visible:outline-hive-lime ${glassPanel}`}
                >
                  <StatusBadge
                    label={brandStatusLabel(membership.status)}
                    tone={brandTone(membership.status)}
                  />
                  <h3 className="text-sm font-semibold">{campaign.title}</h3>
                  <p className="text-sm text-white/75">
                    {creator.display_name}
                  </p>
                  <p
                    className="line-clamp-2 text-xs leading-5 text-white/70"
                    title={campaign.deliverables}
                  >
                    Review submitted content: {campaign.deliverables}
                  </p>
                  {membership.submittedAt && (
                    <p className="text-xs text-white/60">
                      Submitted {formatKolkataDate(membership.submittedAt)} IST
                    </p>
                  )}
                  {membership.reviewDeadline && (
                    <AutoApprovalCountdown
                      deadline={membership.reviewDeadline}
                      now={data.now}
                    />
                  )}
                  <span className="mt-auto text-xs font-semibold text-hive-lime">
                    Review submission →
                  </span>
                </Link>
              )
            })}
        </div>
      ) : (
        <EmptyState
          title="No submissions waiting for review"
          body="Submitted creator work will appear here when it is ready to review."
        />
      )}
      <DashboardViewAll
        href={`${href(routes.brandCampaigns)}?tab=review`}
        label="View all submissions"
      />
    </section>
  )
}
