/** Home, profile, earnings, and notification view models. */

import { creatorCampaignCounts } from "@/features/creator/campaign-views"
import { creatorActionStatuses } from "@/features/creator/constants"
import { routes } from "@/config/routes"
import { campaignCreatorStatusLabels } from "@/features/campaigns/campaign-status"
import { feePaise, netPaise } from "@/lib/platform-fees"
import {
  categoryLabel,
  formatLabel,
  initials,
  languageLabels,
  nicheLabels,
  stageLabel,
  stateLabel,
} from "@/lib/profile-labels"
import { creatorTone } from "@/features/creator/status-tone"
import { mapActiveCampaigns } from "@/features/creator/map-active-campaigns"
import type {
  BrandPage,
  BrandRecord,
  CampaignRecord,
  CreatorHome,
  CreatorNotification,
  CreatorProfileView,
  DashboardShellData,
  EarningsPage,
  ExploreCampaign,
  MembershipRecord,
  MockCreator,
} from "@/features/creator/types"
import { formatFollowerCount, formatKolkataDate } from "@/lib/format"
import { formatPaise } from "@/lib/money"

const monthKey = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
})

type EarningInput = {
  id: string
  campaignId: string
  title?: string
  status: "pending" | "paid"
  grossPaise: number
  at: string
}
type NoteInput = {
  id: string
  href?: string
  campaignId: string
  title: string
  body: string
  unread: boolean
  at: string
}

export function mapShell(
  creator: MockCreator,
  notes: NoteInput[],
  unreadThreads: number,
  memberships: MembershipRecord[] = [],
): DashboardShellData {
  return {
    name: creator.display_name,
    initials: initials(creator.display_name),
    photoUrl: creator.photo,
    notificationUnread: notes.filter((item) => item.unread).length,
    messageUnread: unreadThreads,
    campaignCounts: creatorCampaignCounts(memberships.map((item) => item.status)),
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
  brands: BrandRecord[],
  paymentsEnabled = false,
): CreatorHome {
  const actions = memberships.flatMap((membership) => {
    if (!isAction(membership.status)) return []
    const campaign = findCampaign(campaigns, membership.campaign_id)
    if (!campaign) return []
    return [
      {
        id: membership.id,
        title: campaign.title,
        detail: actionDetail(membership, paymentsEnabled),
        href: routes.creatorWorkspace(campaign.id),
        statusLabel: campaignCreatorStatusLabels[membership.status],
        tone: creatorTone(membership.status),
      },
    ]
  })
  return {
    paymentsEnabled,
    activeCampaigns: mapActiveCampaigns({ campaigns, brands, memberships, paymentsEnabled }),
    name: creator.display_name,
    city: creator.city,
    followersLabel: formatFollowerCount(creator.instagram_followers),
    nicheLabels: nicheLabels(creator.niches),
    actions,
    pendingEarnings: mapPendingEarnings(earnings, campaigns, brands, paymentsEnabled),
    earningYears,
    monthPayouts,
    nowYear: Number(monthKey.format(now).slice(0, 4)),
    nowMonth: Number(monthKey.format(now).slice(5, 7)),
    recommended: recommended
      .filter(
        (item) =>
          item.eligible &&
          (!item.hasMembership || item.statusLabel === "Invited")
      )
      .slice(0, 4),
    activity: activity(campaigns, memberships),
  }
}

export function mapProfile(creator: MockCreator): CreatorProfileView {
  return {
    name: creator.display_name,
    initials: initials(creator.display_name),
    photoUrl: creator.photo,
    city: creator.city,
    stateLabel: stateLabel(creator.state),
    bio: creator.bio,
    followersLabel: formatFollowerCount(creator.instagram_followers),
    priceLabel: formatPaise(creator.starting_price_paise),
    turnaround: `${creator.turnaround_days} days`,
    niches: nicheLabels(creator.niches),
    languages: languageLabels(creator.languages),
    formats: creator.content_formats.map((id) => formatLabel(id)),
    barterLabel: creator.open_to_barter
      ? "Open to product-only briefs"
      : "Paid briefs only",
    samples: creator.portfolio_links,
  }
}

export function mapNotifications(notes: NoteInput[]): CreatorNotification[] {
  return notes.map((note) => ({
    id: note.id,
    href: note.href || routes.creatorWorkspace(note.campaignId),
    title: note.title,
    body: note.body,
    when: formatKolkataDate(note.at),
    unread: note.unread,
  }))
}

export function mapEarnings(
  campaigns: CampaignRecord[],
  earnings: EarningInput[],
  now: Date,
  paymentsEnabled = false,
): EarningsPage {
  const rows = earnings.map((item) => ({
    id: item.id,
    title:
      item.title ??
      findCampaign(campaigns, item.campaignId)?.title ??
      "Campaign",
    status: item.status,
    grossLabel: formatPaise(item.grossPaise),
    feeLabel: formatPaise(feePaise(item.grossPaise)),
    netLabel: formatPaise(netPaise(item.grossPaise)),
    when: formatKolkataDate(item.at),
    at: item.at,
  }))
  const paid = earnings.filter((item) => item.status === "paid")
  const pending = earnings.filter((item) => item.status === "pending")
  const thisMonth = paid.filter(
    (item) => monthKey.format(new Date(item.at)) === monthKey.format(now)
  )
  const sum = paymentsEnabled ? sumNet : sumGross
  return {
    paymentsEnabled,
    pendingLabel: formatPaise(sum(pending)),
    monthLabel: formatPaise(sum(thisMonth)),
    lifetimeLabel: formatPaise(sum(paid)),
    agreedLabel: formatPaise(sumGross(earnings)),
    rows,
  }
}

export function mapBrandPage(
  brand: BrandRecord,
  campaigns: ExploreCampaign[]
): BrandPage {
  return {
    name: brand.brand_name,
    initials: initials(brand.brand_name),
    categoryLabel: categoryLabel(brand.category),
    city: brand.city,
    stateLabel: stateLabel(brand.state),
    stageLabel: stageLabel(brand.brand_stage),
    description: brand.description,
    shipsLabel: brand.ships_products
      ? "Ships products to creators"
      : "Does not ship products",
    campaigns: campaigns.filter((item) => item.brandName === brand.brand_name),
  }
}

function mapPendingEarnings(
  earnings: EarningInput[],
  campaigns: CampaignRecord[],
  brands: BrandRecord[],
  paymentsEnabled: boolean,
): CreatorHome["pendingEarnings"] {
  const pending = earnings.filter((item) => item.status === "pending")
  const amount = (gross: number) => paymentsEnabled ? netPaise(gross) : gross
  return {
    totalLabel: formatPaise(pending.reduce((total, item) => total + amount(item.grossPaise), 0)),
    campaigns: pending.map((earning) => {
      const campaign = findCampaign(campaigns, earning.campaignId)
      const brand = brands.find((item) => item.user_id === campaign?.brand_id)
      return {
        id: earning.id,
        title: campaign?.title ?? earning.title ?? "Campaign unavailable",
        brandName: brand?.brand_name ?? "Brand unavailable",
        amountLabel: formatPaise(amount(earning.grossPaise)),
      }
    }),
  }
}

function activity(
  campaigns: CampaignRecord[],
  memberships: MembershipRecord[]
) {
  return [...memberships]
    .sort(
      (a, b) =>
        Date.parse(b.status_changed_at) - Date.parse(a.status_changed_at)
    )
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
  return creatorActionStatuses.some((item) => item === status)
}

function actionDetail(membership: MembershipRecord, paymentsEnabled: boolean) {
  if (membership.status === "invited") return "The brand invited you. Accept or decline."
  if (membership.status === "revision_requested") return "Upload a new version."
  if (!paymentsEnabled && membership.payment_marked_at) return "Confirm that you received the payment."
  if (!paymentsEnabled) return "The brand pays you directly."
  return "Payout is queued."
}

function sumNet(items: { grossPaise: number }[]) {
  return items.reduce((total, item) => total + netPaise(item.grossPaise), 0)
}

function sumGross(items: { grossPaise: number }[]) {
  return items.reduce((total, item) => total + item.grossPaise, 0)
}

function findCampaign(campaigns: CampaignRecord[], id: string) {
  return campaigns.find((item) => item.id === id)
}
