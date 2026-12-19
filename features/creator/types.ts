/**
 * Screen shapes for the creator app.
 * Campaign and membership fields match the database. Extra fields are marked.
 */

import type { CampaignCreatorStatus } from "@/features/campaigns/campaign-status"
export type { CampaignRecord } from "@/features/campaigns/types"

import type { BadgeTone } from "@/components/shared/status-badge"

export type MembershipRecord = {
  id: string
  campaign_id: string
  creator_id: string
  status: CampaignCreatorStatus
  note: string | null
  agreed_pay_paise: number | null
  applied_at: string | null
  accepted_at: string | null
  status_changed_at: string
  revision_feedback: string | null
  /** Not a database column. Shown after approval. */
  expected_release_at: string | null
  delivery_note?: string | null
  delivery_path?: string | null
  submitted_at?: string | null
  revisions_used?: number
  /** Set when the brand marks a direct payment. Empty until then. */
  payment_marked_at?: string | null
  payment_note?: string | null
  created_at: string
  updated_at: string
}

export type BrandRecord = {
  user_id: string
  brand_name: string
  description: string
  category: string
  city: string
  state: string
  brand_stage: string
  founded_year: number
  ships_products: boolean
  preferred_languages: string[]
}

export type MockCreator = {
  display_name: string
  photo: string
  bio: string
  city: string
  state: string
  niches: string[]
  languages: string[]
  content_formats: string[]
  instagram_followers: number
  starting_price_paise: number
  turnaround_days: number
  open_to_barter: boolean
  portfolio_links: string[]
}

export type ExploreCampaign = {
  id: string
  href: string
  title: string
  brandName: string
  initials: string
  payLabel: string
  payPaise: number
  spotsLabel: string
  deadlineLabel: string
  deadlineAt: string
  createdAt: string
  nicheIds: string[]
  nicheLabels: string[]
  languageIds: string[]
  productProvided: boolean
  eligible: boolean
  reason: string | null
  hasMembership: boolean
  statusLabel?: string
  tone?: BadgeTone
  matchScore: number
}

export type ExploreBrand = {
  id: string
  href: string
  name: string
  initials: string
  categoryId: string
  categoryLabel: string
  stateId: string
  city: string
  stageId: string
  stageLabel: string
  description: string
}

export type CreatorHome = {
  activeCampaigns: {
    id: string
    href: string
    title: string
    brandName: string
    payLabel: string
    deliverables: string
  }[]
  name: string
  city: string
  followersLabel: string
  nicheLabels: string[]
  actions: { id: string; title: string; detail: string; href: string; statusLabel: string; tone: BadgeTone }[]
  /** False while Creahive is not moving money. Home amounts are then the agreed pay. */
  paymentsEnabled: boolean
  pendingEarnings: {
    totalLabel: string
    campaigns: { id: string; title: string; brandName: string; amountLabel: string }[]
  }
  /** Monthly net paise, January to December, for the home earnings charts. */
  earningYears: { year: number; months: number[] }[]
  /** Paid campaigns for each month of the current year. Amounts are net paise. */
  monthPayouts: { month: number; items: { brand: string; campaign: string; detail: string; netPaise: number }[] }[]
  nowYear: number
  nowMonth: number
  recommended: ExploreCampaign[]
  activity: { id: string; title: string; when: string; statusLabel: string; tone: BadgeTone }[]
}

export type CampaignDetail = {
  id: string
  title: string
  brandName: string
  brandHref: string
  initials: string
  city: string
  categoryLabel: string
  stageLabel: string
  description: string
  brief: string
  deliverables: string
  dos: string | null
  usageLabel: string
  payLabel: string
  spotsLabel: string
  deadlineLabel: string
  productLabel: string
  requirements: string[]
  apply:
    | { kind: "apply"; eligible: boolean; reason: string | null }
    | { kind: "invited" }
    | { kind: "applied"; note: string | null }
    | { kind: "member"; statusLabel: string; workspaceHref: string }
}

export type MyCampaign = {
  id: string
  href: string
  title: string
  brandName: string
  status: CampaignCreatorStatus
  statusLabel: string
  tone: BadgeTone
  payLabel: string
  deadlineLabel: string
}

export type Workspace = {
  id: string
  title: string
  brandName: string
  status: CampaignCreatorStatus
  statusLabel: string
  tone: BadgeTone
  brief: string
  deliverables: string
  dos: string | null
  usageLabel: string
  requirements: string[]
  steps: { id: string; label: string; state: "done" | "current" | "upcoming" }[]
  showUpload: boolean
  uploadLabel: string
  revisionNote: string | null
  paymentTitle: string
  paymentBody: string
  releaseLabel: string | null
  /** True after the brand marks a direct payment and the creator has not confirmed it. */
  canConfirmPayment: boolean
  /** True 3 days after approval when the brand has not marked the payment. */
  canReportNonPayment: boolean
  messages: { id: string; from: "creator" | "brand"; body: string; when: string }[]
  canReply: boolean
}

export type Conversation = {
  id: string
  campaignId: string
  title: string
  brandName: string
  unread: number
  preview: string
  messages: { id: string; from: "creator" | "brand"; body: string; when: string }[]
  canReply: boolean
}

export type EarningRow = {
  id: string
  title: string
  status: "pending" | "paid"
  grossLabel: string
  feeLabel: string
  netLabel: string
  when: string
  at: string
}

export type EarningsPage = {
  paymentsEnabled: boolean
  pendingLabel: string
  monthLabel: string
  lifetimeLabel: string
  agreedLabel: string
  rows: EarningRow[]
}

export type CreatorNotification = {
  id: string
  href: string
  title: string
  body: string
  when: string
  unread: boolean
}

export type CreatorProfileView = {
  name: string
  initials: string
  photoUrl: string
  city: string
  stateLabel: string
  bio: string
  followersLabel: string
  priceLabel: string
  turnaround: string
  niches: string[]
  languages: string[]
  formats: string[]
  barterLabel: string
  samples: string[]
}

export type BrandPage = {
  name: string
  initials: string
  categoryLabel: string
  city: string
  stateLabel: string
  stageLabel: string
  description: string
  shipsLabel: string
  campaigns: ExploreCampaign[]
}

export type { DashboardShellData } from "@/types/dashboard"
