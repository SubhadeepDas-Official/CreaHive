import "server-only"

import { cache } from "react"
import { connection } from "next/server"
import { brandColumns, campaignColumns, creatorColumns, memberColumns, parseBrand, parseCampaigns, parseCreator, parseMembers, withSpots } from "@/features/campaigns/records"
import { campaignSession } from "@/features/campaigns/session"
import { paymentsEnabled } from "@/server/app-settings"
import { listNotifications } from "@/features/notifications/queries"
import { mapBrandPage, mapEarnings, mapHome, mapNotifications, mapProfile, mapShell } from "@/features/creator/map-home"
import { mapCampaignDetail, mapExploreBrands, mapExploreCampaigns, mapMyCampaigns } from "@/features/creator/map-campaigns"
import { mapWorkspace } from "@/features/creator/map-workspace"
import type { AccountPrefs } from "@/features/brand/types"
import type { MockCreator } from "@/features/creator/types"

const defaultPrefs: AccountPrefs = { campaign_updates: true, messages: true, payouts: true }
const blankCreator: MockCreator = {
  display_name: "Creator",
  photo: "",
  bio: "",
  city: "",
  state: "",
  niches: [],
  languages: [],
  content_formats: [],
  instagram_followers: 0,
  starting_price_paise: 0,
  turnaround_days: 1,
  open_to_barter: false,
  portfolio_links: [],
}

type Bundle = Awaited<ReturnType<typeof readBundle>>

const readBundle = cache(async function readBundle() {
  await connection()
  const session = await campaignSession()
  if (!session) return null
  const { db, userId } = session
  const notificationsPromise = listNotifications(db, userId)
  const [profileResult, memberResult, liveResult, prefsResult, paymentsOn] = await Promise.all([
    db.from("creator_profiles").select(creatorColumns).eq("user_id", userId).maybeSingle(),
    db.from("campaign_creators").select(memberColumns).eq("creator_id", userId).limit(50),
    db.from("campaigns").select(campaignColumns).eq("status", "live").order("created_at", { ascending: false }).limit(50),
    db.from("notification_preferences").select("campaign_updates, messages, payouts").eq("user_id", userId).maybeSingle(),
    paymentsEnabled(),
  ])
  const notifications = await notificationsPromise
  const creator = parseCreator(profileResult.data)
  const members = parseMembers(memberResult.data ?? [])
  const memberCampaignIds = members.map((item) => item.campaign_id)
  const extra = memberCampaignIds.length
    ? parseCampaigns((await db.from("campaigns").select(campaignColumns).in("id", memberCampaignIds)).data ?? [])
    : []
  const campaigns = withSpots(dedupeCampaigns([...parseCampaigns(liveResult.data ?? []), ...extra]), members)
  const brandIds = [...new Set(campaigns.map((item) => item.brand_id))]
  const brands = brandIds.length
    ? (await db.from("brand_profiles").select(brandColumns).in("user_id", brandIds)).data?.flatMap((row) => {
        const brand = parseBrand(row)
        return brand ? [brand] : []
      }) ?? []
    : []
  return {
    creator: creator ?? { ...blankCreator, id: userId, photo: "" },
    profile: creator ? { ...creator } : blankCreator,
    members,
    campaigns,
    brands,
    prefs: prefsOf(prefsResult.data),
    paymentsEnabled: paymentsOn,
    notifications,
    userId,
  }
})

function dedupeCampaigns(campaigns: ReturnType<typeof parseCampaigns>) {
  const seen = new Set<string>()
  return campaigns.filter((item) => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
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

async function bundle(): Promise<Bundle | null> {
  return readBundle()
}

export async function loadCreatorShell() {
  const data = await bundle()
  if (!data) return mapShell(blankCreator, [], 0, [])
  return mapShell(data.profile, data.notifications.map(toNote), 0, data.members)
}

export async function loadCreatorHome() {
  const data = await bundle()
  const now = new Date()
  const year = Number(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric" }).format(now))
  if (!data) return mapHome(blankCreator, [], [], [], [], [{ year, months: Array(12).fill(0) }], [], now, [], false)
  const recommended = mapExploreCampaigns(data.campaigns, data.brands, data.members, data.profile)
  const earnings = data.members.flatMap((member) => {
    if (member.status !== "approved" && member.status !== "paid") return []
    return [{
      id: member.id,
      campaignId: member.campaign_id,
      status: member.status === "paid" ? "paid" as const : "pending" as const,
      grossPaise: member.agreed_pay_paise ?? 0,
      at: member.status_changed_at,
    }]
  })
  return mapHome(data.profile, data.campaigns, data.members, recommended, earnings, [{ year, months: Array(12).fill(0) }], [], now, data.brands, data.paymentsEnabled)
}

export async function loadExplorePage() {
  const data = await bundle()
  if (!data) return { campaigns: [], brands: [] }
  return {
    campaigns: mapExploreCampaigns(data.campaigns.filter((item) => item.status === "live"), data.brands, data.members, data.profile),
    brands: mapExploreBrands(data.brands),
  }
}

export async function loadCampaignDetail(id: string) {
  const data = await bundle()
  const campaign = data?.campaigns.find((item) => item.id === id)
  if (!data || !campaign) return null
  return mapCampaignDetail(campaign, data.brands, data.members, data.profile)
}

export async function loadMyCampaigns() {
  const data = await bundle()
  if (!data) return []
  const joined = data.campaigns.filter((item) => data.members.some((member) => member.campaign_id === item.id))
  return mapMyCampaigns(joined, data.brands, data.members)
}

export async function loadWorkspace(id: string) {
  const data = await bundle()
  const campaign = data?.campaigns.find((item) => item.id === id)
  const membership = data?.members.find((item) => item.campaign_id === id)
  const brand = data?.brands.find((item) => item.user_id === campaign?.brand_id)
  if (!data || !campaign || !membership || !brand) return null
  return mapWorkspace(campaign, brand, membership, [], data.paymentsEnabled)
}

export async function loadEarnings() {
  const data = await bundle()
  const earnings = data?.members.flatMap((member) => {
    if (member.status !== "approved" && member.status !== "paid") return []
    return [{
      id: member.id,
      campaignId: member.campaign_id,
      status: member.status === "paid" ? "paid" as const : "pending" as const,
      grossPaise: member.agreed_pay_paise ?? 0,
      at: member.status_changed_at,
    }]
  }) ?? []
  return mapEarnings(data?.campaigns ?? [], earnings, new Date(), data?.paymentsEnabled ?? false)
}

export async function loadCreatorNotifications() {
  const data = await bundle()
  if (!data) return []
  return mapNotifications(data.notifications.map(toNote))
}

function toNote(note: { id: string; href: string; campaignId: string; title: string; body: string; at: string; unread: boolean }) {
  return note
}

export async function loadCreatorProfile() {
  const data = await bundle()
  return mapProfile(data?.profile ?? blankCreator)
}

export async function loadBrandPage(id: string) {
  const data = await bundle()
  const brand = data?.brands.find((item) => item.user_id === id)
  if (!data || !brand) return null
  const campaigns = mapExploreCampaigns(data.campaigns, data.brands, data.members, data.profile)
  return mapBrandPage(brand, campaigns)
}

export async function loadCreatorPrefs() {
  const data = await bundle()
  return data?.prefs ?? defaultPrefs
}
