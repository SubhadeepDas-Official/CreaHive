import "server-only"

import { portfolioLinksForBrand } from "@/config/blocked-portfolio-hosts"
import { connection } from "next/server"
import { campaignColumns, creatorColumns, memberColumns, parseBrand, parseCampaigns, parseCreator, parseMembers, toBrandMembership, withSpots, brandColumns } from "@/features/campaigns/records"
import { campaignSession } from "@/features/campaigns/session"
import { paymentsEnabled } from "@/server/app-settings"
import { listNotifications } from "@/features/notifications/queries"
import type { AccountPrefs, BrandBillingDetails, BrandData, BrandTransaction } from "@/features/brand/types"

const defaultPrefs: AccountPrefs = { campaign_updates: true, messages: true, payouts: true }
const creatorLimit = 50

/** Campaigns, applicants, and creators for the signed-in brand. Empty when signed out. */
export async function loadLiveBrandDashboard(): Promise<BrandData> {
  await connection()
  const session = await campaignSession()
  const now = new Date().toISOString()
  if (!session) return emptyBrand(now, "brand", false)
  const { db, userId } = session
  const notificationsPromise = listNotifications(db, userId)
  const [brandResult, campaignResult, billingResult, prefsResult, paymentsOn] = await Promise.all([
    db.from("brand_profiles").select(brandColumns).eq("user_id", userId).maybeSingle(),
    db.from("campaigns").select(campaignColumns).eq("brand_id", userId).order("updated_at", { ascending: false }).limit(50),
    db.from("brand_billing").select("company_name, gstin, address").eq("user_id", userId).maybeSingle(),
    db.from("notification_preferences").select("campaign_updates, messages, payouts").eq("user_id", userId).maybeSingle(),
    paymentsEnabled(),
  ])
  const notifications = await notificationsPromise
  const brand = parseBrand(brandResult.data) ?? emptyBrand(now, userId, paymentsOn).brand
  const campaigns = withSpots(parseCampaigns(campaignResult.data ?? []), [])
  const ids = campaigns.map((item) => item.id)
  const members = ids.length
    ? parseMembers((await db.from("campaign_creators").select(memberColumns).in("campaign_id", ids).limit(200)).data ?? [])
    : []
  const spotted = withSpots(campaigns, members)
  const creatorIds = [...new Set(members.map((item) => item.creator_id))]
  const [known, discovered, funding] = await Promise.all([
    creatorIds.length ? db.from("creator_profiles").select(creatorColumns).in("user_id", creatorIds) : Promise.resolve({ data: [] }),
    db.from("creator_profiles").select(creatorColumns).eq("onboarding_completed", true).limit(creatorLimit),
    db.from("campaign_funding_requests").select("id, campaign_id, utr, gross_paise, fee_paise, total_paise, status, created_at").eq("brand_id", userId).limit(50),
  ])
  const creators = uniqueCreators([...(known.data ?? []), ...(discovered.data ?? [])])
  return {
    brand,
    campaigns: spotted,
    creators,
    memberships: members.map((member) => toBrandMembership(member, spotted.find((item) => item.id === member.campaign_id)?.review_window_days ?? 5)),
    conversations: [],
    groupConversations: [],
    transactions: fundingRows(funding.data ?? []),
    notifications,
    shortlist: [],
    now,
    billing: billingOf(billingResult.data, brand.brand_name),
    notificationPrefs: prefsOf(prefsResult.data),
    paymentsEnabled: paymentsOn,
  }
}

function uniqueCreators(rows: unknown[]) {
  const seen = new Set<string>()
  return rows.flatMap((row) => {
    const creator = parseCreator(row)
    if (!creator || seen.has(creator.id)) return []
    seen.add(creator.id)
    return [{ ...creator, portfolio_links: portfolioLinksForBrand(creator.portfolio_links) }]
  })
}

function fundingRows(rows: unknown[]): BrandTransaction[] {
  const parsed = rows.flatMap((row) => {
    if (!row || typeof row !== "object") return []
    const item = row as Record<string, unknown>
    if (typeof item.id !== "string" || typeof item.campaign_id !== "string") return []
    return [{
      id: item.id,
      campaignId: item.campaign_id,
      creatorId: null,
      kind: "funding" as const,
      status: "awaiting_funding" as const,
      grossPaise: numberOf(item.total_paise),
      feePaise: numberOf(item.fee_paise),
      netPaise: numberOf(item.gross_paise),
      at: typeof item.created_at === "string" ? item.created_at : new Date().toISOString(),
      reference: typeof item.utr === "string" ? item.utr : undefined,
    }]
  })
  return parsed
}

function billingOf(row: unknown, company: string): BrandBillingDetails | null {
  if (!row || typeof row !== "object") return null
  const item = row as Record<string, unknown>
  if (typeof item.company_name !== "string" || typeof item.address !== "string") return null
  return { company: item.company_name, gst: typeof item.gstin === "string" ? item.gstin : "", address: item.address || company }
}

function prefsOf(row: unknown): AccountPrefs {
  if (!row || typeof row !== "object") return defaultPrefs
  const item = row as Record<string, unknown>
  return {
    campaign_updates: item.campaign_updates !== false,
    messages: item.messages !== false,
    payouts: item.payouts !== false,
  }
}

function numberOf(value: unknown) {
  return typeof value === "number" ? value : 0
}

function emptyBrand(now: string, userId: string, paymentsOn: boolean): BrandData {
  return {
    brand: {
      user_id: userId,
      brand_name: "Your brand",
      description: "",
      category: "",
      city: "",
      state: "",
      brand_stage: "",
      founded_year: 0,
      ships_products: false,
      preferred_languages: [],
    },
    campaigns: [],
    creators: [],
    memberships: [],
    conversations: [],
    groupConversations: [],
    transactions: [],
    notifications: [],
    shortlist: [],
    now,
    billing: null,
    notificationPrefs: defaultPrefs,
    paymentsEnabled: paymentsOn,
  }
}
