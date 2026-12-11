/** Home, profile, earnings, and notification view models. */

import { routes } from "@/config/routes"
import { campaignCreatorStatusLabels } from "@/features/campaigns/campaign-status"
import { feePaise, netPaise } from "@/features/creator/fees"
import { categoryLabel, formatLabel, initials, languageLabels, nicheLabels, stageLabel, stateLabel } from "@/features/creator/map-labels"
import { creatorTone } from "@/features/creator/status-tone"
import type {
  BrandPage,
  BrandRecord,
  CampaignRecord,
  CreatorHome,
  CreatorNotification,
  CreatorProfileView,
  CreatorShellData,
  EarningsPage,
  ExploreCampaign,
  MembershipRecord,
  MockCreator,
} from "@/features/creator/types"
import { formatFollowerCount, formatKolkataDate } from "@/lib/format"
import { formatPaise } from "@/lib/money"

const monthKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit" })

type EarningInput = { id: string; campaignId: string; title?: string; status: "pending" | "paid"; grossPaise: number; at: string }
type NoteInput = { id: string; campaignId: string; title: string; body: string; unread: boolean; at: string }

export function mapShell(creator: MockCreator, notes: NoteInput[], unreadThreads: number): CreatorShellData {
  return {
    name: creator.display_name,
    initials: initials(creator.display_name),
    notificationUnread: notes.filter((item) => item.unread).length,
    messageUnread: unreadThreads,
  }
}

export function mapHome(
  creator: MockCreator,
  campaigns: CampaignRecord[],
  memberships: MembershipRecord[],
  recommended: ExploreCampaign[],
  earnings: EarningInput[],
  earningYears: { year: number; months: number[] }[],
  monthPayouts: CreatorHome["monthPayouts"],
  now: Date,
): CreatorHome {
  const actions = memberships.flatMap((membership) => {
    if (!isAction(membership.status)) return []
    const campaign = findCampaign(campaigns, membership.campaign_id)
    if (!campaign) return []
    return [
      {
        id: membership.id,
        title: campaign.title,
        detail: actionDetail(membership.status),
        href: routes.creatorWorkspace(campaign.id),
        statusLabel: campaignCreatorStatusLabels[membership.status],
        tone: creatorTone(membership.status),
      },
    ]
  })
  return {
    name: creator.display_name,
    city: creator.city,
    followersLabel: formatFollowerCount(creator.instagram_followers),
    nicheLabels: nicheLabels(creator.niches),
    actions,
    stats: homeStats(memberships, earnings),
    earningYears,
    monthPayouts,
    nowYear: Number(monthKey.format(now).slice(0, 4)),
    nowMonth: Number(monthKey.format(now).slice(5, 7)),
    recommended: recommended
      .filter((item) => item.eligible && (!item.hasMembership || item.statusLabel === "Invited"))
      .slice(0, 4),
    activity: activity(campaigns, memberships),
  }
}

export function mapProfile(creator: MockCreator): CreatorProfileView {
  return {
    name: creator.display_name,
    initials: initials(creator.display_name),
    city: creator.city,
    stateLabel: stateLabel(creator.state),
    bio: creator.bio,
    followersLabel: formatFollowerCount(creator.instagram_followers),
    priceLabel: formatPaise(creator.starting_price_paise),
    turnaround: `${creator.turnaround_days} days`,
    niches: nicheLabels(creator.niches),
    languages: languageLabels(creator.languages),
    formats: creator.content_formats.map((id) => formatLabel(id)),
    barterLabel: creator.open_to_barter ? "Open to product-only briefs" : "Paid briefs only",
    samples: creator.portfolio_links,
  }
}

export function mapNotifications(notes: NoteInput[]): CreatorNotification[] {
  return notes.map((note) => ({
    id: note.id,
    href: routes.creatorWorkspace(note.campaignId),
    title: note.title,
    body: note.body,
    when: formatKolkataDate(note.at),
    unread: note.unread,
  }))
}

export function mapEarnings(campaigns: CampaignRecord[], earnings: EarningInput[], now: Date): EarningsPage {
  const rows = earnings.map((item) => ({
    id: item.id,
    title: item.title ?? findCampaign(campaigns, item.campaignId)?.title ?? "Campaign",
    status: item.status,
    grossLabel: formatPaise(item.grossPaise),
    feeLabel: formatPaise(feePaise(item.grossPaise)),
    netLabel: formatPaise(netPaise(item.grossPaise)),
    when: formatKolkataDate(item.at),
    at: item.at,
  }))
  const paid = earnings.filter((item) => item.status === "paid")
  const pending = earnings.filter((item) => item.status === "pending")
  const thisMonth = paid.filter((item) => monthKey.format(new Date(item.at)) === monthKey.format(now))
  return {
    pendingLabel: formatPaise(sumNet(pending)),
    monthLabel: formatPaise(sumNet(thisMonth)),
    lifetimeLabel: formatPaise(sumNet(paid)),
    rows,
  }
}

export function mapBrandPage(brand: BrandRecord, campaigns: ExploreCampaign[]): BrandPage {
  return {
    name: brand.brand_name,
    initials: initials(brand.brand_name),
    categoryLabel: categoryLabel(brand.category),
    city: brand.city,
    stateLabel: stateLabel(brand.state),
    stageLabel: stageLabel(brand.brand_stage),
    description: brand.description,
    shipsLabel: brand.ships_products ? "Ships products to creators" : "Does not ship products",
    campaigns: campaigns.filter((item) => item.brandName === brand.brand_name),
  }
}

function homeStats(memberships: MembershipRecord[], earnings: EarningInput[]) {
  const active = memberships.filter((item) =>
    ["accepted", "submitted", "revision_requested", "approved"].includes(item.status),
  ).length
  const pending = earnings.filter((item) => item.status === "pending")
  return [
    { label: "Active campaigns", value: String(active), hint: "Accepted through approved", tone: "glass" as const },
    { label: "Pending earnings", value: formatPaise(sumNet(pending)), hint: "After the platform fee", tone: "glass" as const },
  ]
}

function activity(campaigns: CampaignRecord[], memberships: MembershipRecord[]) {
  return [...memberships]
    .sort((a, b) => Date.parse(b.status_changed_at) - Date.parse(a.status_changed_at))
    .slice(0, 5)
    .flatMap((membership) => {
      const campaign = findCampaign(campaigns, membership.campaign_id)
      if (!campaign) return []
      return [
        {
          id: membership.id,
          title: campaign.title,
          when: formatKolkataDate(membership.status_changed_at),
          statusLabel: campaignCreatorStatusLabels[membership.status],
          tone: creatorTone(membership.status),
        },
      ]
    })
}

function isAction(status: MembershipRecord["status"]) {
  return status === "invited" || status === "revision_requested" || status === "approved"
}

function actionDetail(status: MembershipRecord["status"]) {
  if (status === "invited") return "The brand invited you. Accept or decline."
  if (status === "revision_requested") return "Upload a new version."
  return "Payout is queued."
}

function sumNet(items: { grossPaise: number }[]) {
  return items.reduce((total, item) => total + netPaise(item.grossPaise), 0)
}

function findCampaign(campaigns: CampaignRecord[], id: string) {
  return campaigns.find((item) => item.id === id)
}
