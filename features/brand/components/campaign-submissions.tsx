"use client"

/** One review card for each creator holding a campaign spot. */
import { BrandSubmissionCard } from "@/features/brand/components/brand-submission-card"
import { EmptyState } from "@/components/shared/empty-state"
import { holdingSpots } from "@/features/brand/presentation"
import type { BrandData } from "@/features/brand/types"
import type { CampaignRecord } from "@/features/campaigns/types"

export function CampaignSubmissions({
  data,
  campaign,
}: {
  data: BrandData
  campaign: CampaignRecord
}) {
  const members = holdingSpots(
    data.memberships.filter((item) => item.campaignId === campaign.id)
  )
  if (!members.length)
    return (
      <EmptyState
        title="No creators accepted yet"
        body="Accepted creators and their deliverables will appear here."
      />
    )
  return (
    <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
      {members.map((item) => (
        <div
          key={item.id}
          id={`submission-${item.id}`}
          className="min-w-0 scroll-mt-24"
        >
          <BrandSubmissionCard
            data={data}
            campaign={campaign}
            membership={item}
          />
        </div>
      ))}
    </div>
  )
}
