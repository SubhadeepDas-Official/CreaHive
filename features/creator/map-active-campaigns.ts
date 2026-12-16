/** Maps enrolled, unfinished campaigns to the dashboard list. */

import { routes } from "@/config/routes"
import { netPaise } from "@/lib/platform-fees"
import type { BrandRecord, CampaignRecord, CreatorHome, MembershipRecord } from "@/features/creator/types"
import { formatPaise } from "@/lib/money"

/** Includes work accepted through approval, using agreed pay when it is available. */
export function mapActiveCampaigns({ campaigns, brands, memberships, paymentsEnabled }: {
  campaigns: CampaignRecord[]
  brands: BrandRecord[]
  memberships: MembershipRecord[]
  paymentsEnabled: boolean
}): CreatorHome["activeCampaigns"] {
  return memberships.flatMap((membership) => {
    if (!["accepted", "submitted", "revision_requested", "approved"].includes(membership.status)) return []
    const campaign = campaigns.find((item) => item.id === membership.campaign_id)
    if (!campaign) return []
    const brand = brands.find((item) => item.user_id === campaign.brand_id)
    const pay = membership.agreed_pay_paise ?? campaign.pay_per_creator_paise
    return [{
      id: campaign.id,
      href: routes.creatorWorkspace(campaign.id),
      title: campaign.title,
      brandName: brand?.brand_name ?? "Brand unavailable",
      payLabel: formatPaise(paymentsEnabled ? netPaise(pay) : pay),
      deliverables: campaign.deliverables,
    }]
  })
}
