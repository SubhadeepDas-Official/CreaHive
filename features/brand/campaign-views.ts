/** Complete campaign lists and navbar counts share the same existing status rules. */
import { brandDashboardActions } from "@/features/brand/dashboard-actions"
import { brandCampaignTabs } from "@/features/brand/constants"
import type { BrandCampaignViewData } from "@/features/brand/types"

export function brandCampaignsFor(data: BrandCampaignViewData, view: string) {
  if (view === "attention" || view === "review") {
    const ids = new Set(
      brandDashboardActions(data)
        .filter((item) => view !== "review" || item.status === "submitted")
        .map((item) => item.campaign.id)
    )
    return data.campaigns.filter((item) => ids.has(item.id))
  }
  const current =
    brandCampaignTabs.find((item) => item.id === view) ?? brandCampaignTabs[0]
  return data.campaigns.filter((item) => current.statuses.includes(item.status))
}
