/** Brand screens. The preview keeps sample rows. A signed-in brand reads their own rows. */
import { cache } from "react"
import { brandCampaignNavigation } from "@/config/dashboard-navigation"
import { brandCampaignsFor } from "@/features/brand/campaign-views"
import { loadLiveBrandDashboard } from "@/features/brand/live-dashboard"
import { mockBrandData } from "@/features/brand/mock-data"
import { initials } from "@/lib/profile-labels"
import type { AccountPrefs, BrandData } from "@/features/brand/types"
import type { DashboardShellData } from "@/types/dashboard"

const defaultPrefs: AccountPrefs = { campaign_updates: true, messages: true, payouts: true }

const loadBrand = cache(async (fixture: boolean, empty: boolean): Promise<BrandData> => {
  if (!fixture) return loadLiveBrandDashboard()
  return {
    ...mockBrandData,
    ...(empty
      ? {
          campaigns: [],
          creators: [],
          memberships: [],
          conversations: [],
          groupConversations: [],
          transactions: [],
          notifications: [],
          shortlist: [],
        }
      : {}),
    now: new Date().toISOString(),
    billing: null,
    notificationPrefs: defaultPrefs,
    paymentsEnabled: false,
  }
})

export async function getBrandDashboard(empty = false, fixture = false) {
  return loadBrand(fixture, empty)
}

export async function getBrandShell(fixture = false): Promise<DashboardShellData> {
  const data = await loadBrand(fixture, false)
  return {
    campaignCounts: Object.fromEntries(brandCampaignNavigation.map((item) => [item.id, brandCampaignsFor(data, item.id).length])),
    name: data.brand.brand_name,
    initials: initials(data.brand.brand_name),
    notificationUnread: data.notifications.filter((item) => item.unread).length,
    messageUnread: [...data.conversations, ...data.groupConversations].reduce((sum, item) => sum + item.unread, 0),
  }
}
