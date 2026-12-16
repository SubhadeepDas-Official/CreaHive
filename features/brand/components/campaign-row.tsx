"use client"

/** Owner details adapt the existing campaign tile instead of rebuilding its card. */
import { CampaignDetails } from "@/features/brand/components/campaign-details"
import { CampaignCard } from "@/components/shared/campaign-card"
import { ProgressBar } from "@/components/shared/progress-bar"
import { brandStatusLabel, brandTone } from "@/features/brand/presentation"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { routes } from "@/config/routes"
import { formatPaise } from "@/lib/money"
import { formatKolkataDate } from "@/lib/format"
import type { CampaignRecord } from "@/features/campaigns/types"

export function CampaignRow({
  campaign,
  applicants,
  approved = 0,
  progress = false,
  detailed = false,
  compact = false,
  campaignView,
}: {
  campaign: CampaignRecord
  applicants: number
  approved?: number
  progress?: boolean
  detailed?: boolean
  compact?: boolean
  campaignView?: string
}) {
  const { href } = useBrandUI()
  return (
    <CampaignCard
      compact={compact}
      summary={compact ? campaign.deliverables : undefined}
      href={href(routes.brandCampaign(campaign.id, campaignView))}
      title={campaign.title}
      statusLabel={brandStatusLabel(campaign.status)}
      tone={brandTone(campaign.status)}
      payLabel={`${formatPaise(campaign.pay_per_creator_paise)} per creator`}
      spotsLabel={`${campaign.spots_held}/${campaign.spots_total} spots filled`}
      deadlineLabel={`${formatKolkataDate(campaign.apply_deadline)} IST`}
      niches={[]}
      eligible
      reason={`${applicants} applicants waiting`}
    >
      {progress && (
        <div className="grid gap-3 sm:grid-cols-2">
          <ProgressBar
            label="Spots filled"
            value={campaign.spots_held}
            total={campaign.spots_total}
          />
          <ProgressBar
            label="Content approved"
            value={approved}
            total={campaign.spots_total}
          />
        </div>
      )}
      {detailed && <CampaignDetails campaign={campaign} />}
    </CampaignCard>
  )
}
