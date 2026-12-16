/** Formatting and derived totals for mock brand screens; money remains integer paise. */
import {
  campaignStatusLabels,
  campaignCreatorStatusLabels,
  campaignSpotStatuses,
  type CampaignStatus,
  type CampaignCreatorStatus,
} from "@/features/campaigns/campaign-status"
import type {
  BrandCreator,
  BrandData,
  BrandMembership,
} from "@/features/brand/types"
import type { BadgeTone } from "@/components/shared/status-badge"
import { formatFollowerCount } from "@/lib/format"
import { formatPaise } from "@/lib/money"
import { languageLabels, nicheLabels, stateLabel } from "@/lib/profile-labels"
import { campaignFunding } from "@/lib/platform-fees"

const tones: Partial<
  Record<CampaignStatus | CampaignCreatorStatus, BadgeTone>
> = {
  draft: "zinc",
  awaiting_funding: "amber",
  live: "lime",
  closed: "zinc",
  completed: "emerald",
  cancelled: "rose",
  applied: "sky",
  invited: "amber",
  accepted: "lime",
  submitted: "teal",
  revision_requested: "violet",
  approved: "emerald",
  paid: "lime",
}
export const brandTone = (status: CampaignStatus | CampaignCreatorStatus) =>
  tones[status] ?? "zinc"
export function brandStatusLabel(
  status: CampaignStatus | CampaignCreatorStatus
) {
  return status in campaignStatusLabels
    ? campaignStatusLabels[status as CampaignStatus]
    : campaignCreatorStatusLabels[status as CampaignCreatorStatus]
}
export function creatorProfile(creator: BrandCreator, pricing = true) {
  return {
    name: creator.display_name,
    photo: creator.photo,
    location: `${creator.city}, ${stateLabel(creator.state)}`,
    followers: formatFollowerCount(creator.instagram_followers),
    niches: nicheLabels(creator.niches),
    languages: languageLabels(creator.languages),
    ...(pricing
      ? {
          price: `From ${formatPaise(creator.starting_price_paise)}`,
          turnaround: `${creator.turnaround_days} days`,
        }
      : {}),
  }
}
export function holdingSpots(items: BrandMembership[]) {
  return items.filter((item) =>
    campaignSpotStatuses.some((status) => status === item.status)
  )
}
function amountDue(data: BrandData, payPaise: number, spots: number) {
  if (!data.paymentsEnabled) return payPaise * spots
  return campaignFunding(payPaise, spots).totalDue
}

export function brandTotals(data: BrandData) {
  const funding = data.paymentsEnabled
    ? data.campaigns
        .filter((item) => item.funded_at)
        .reduce(
          (sum, item) => sum + amountDue(data, item.pay_per_creator_paise, item.spots_total),
          0
        )
    : holdingSpots(data.memberships).reduce((sum, item) => sum + item.agreedPayPaise, 0)
  const awaiting = data.campaigns
    .filter((item) => item.status === "awaiting_funding")
    .reduce(
      (sum, item) => sum + amountDue(data, item.pay_per_creator_paise, item.spots_total),
      0
    )
  const paid = data.memberships
    .filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + item.agreedPayPaise, 0)
  const pending = data.memberships
    .filter((item) => item.status === "approved")
    .reduce((sum, item) => sum + item.agreedPayPaise, 0)
  const review = data.memberships
    .filter((item) => item.status === "submitted")
    .reduce((sum, item) => sum + item.agreedPayPaise, 0)
  return { funding, awaiting, paid, pending, review }
}
