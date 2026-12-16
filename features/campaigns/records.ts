/** Turns database rows into the campaign shapes the screens already use. */

import { z } from "zod"
import { campaignCreatorStatuses, campaignSpotStatuses, campaignStatuses } from "@/features/campaigns/campaign-status"
import type { CampaignRecord } from "@/features/campaigns/types"
import type { BrandMembership } from "@/features/brand/types"
import type { BrandRecord, MembershipRecord, MockCreator } from "@/features/creator/types"

const day = 86_400_000

const campaignRow = z.object({
  id: z.uuid(),
  brand_id: z.uuid(),
  title: z.string(),
  brief: z.string(),
  deliverables: z.string(),
  dos_and_donts: z.string().nullable(),
  usage_rights: z.enum(["organic_only", "organic_and_ads"]),
  product_provided: z.boolean(),
  pay_per_creator_paise: z.number().int(),
  spots_total: z.number().int(),
  min_followers: z.number().int(),
  required_niches: z.array(z.string()),
  required_languages: z.array(z.string()),
  apply_deadline: z.string(),
  content_due_days: z.number().int(),
  revision_rounds: z.number().int(),
  review_window_days: z.number().int(),
  status: z.enum(campaignStatuses),
  funded_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
}).strict()

const memberRow = z.object({
  id: z.uuid(),
  campaign_id: z.uuid(),
  creator_id: z.uuid(),
  status: z.enum(campaignCreatorStatuses),
  note: z.string().nullable(),
  agreed_pay_paise: z.number().int().nullable(),
  applied_at: z.string().nullable(),
  accepted_at: z.string().nullable(),
  status_changed_at: z.string(),
  delivery_note: z.string().nullable(),
  delivery_path: z.string().nullable(),
  revision_feedback: z.string().nullable(),
  submitted_at: z.string().nullable(),
  revisions_used: z.number().int(),
  payment_marked_at: z.string().nullable(),
  payment_note: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
}).strict()

export const campaignColumns = "id, brand_id, title, brief, deliverables, dos_and_donts, usage_rights, product_provided, pay_per_creator_paise, spots_total, min_followers, required_niches, required_languages, apply_deadline, content_due_days, revision_rounds, review_window_days, status, funded_at, created_at, updated_at"
export const memberColumns = "id, campaign_id, creator_id, status, note, agreed_pay_paise, applied_at, accepted_at, status_changed_at, delivery_note, delivery_path, revision_feedback, submitted_at, revisions_used, payment_marked_at, payment_note, created_at, updated_at"

export function parseCampaigns(rows: unknown): CampaignRecord[] {
  const parsed = z.array(campaignRow).safeParse(rows)
  if (!parsed.success) return []
  return parsed.data.map((row) => ({ ...row, spots_held: 0 }))
}

export function withSpots(campaigns: CampaignRecord[], members: MembershipRecord[]) {
  return campaigns.map((campaign) => ({
    ...campaign,
    spots_held: members.filter((item) => item.campaign_id === campaign.id && campaignSpotStatuses.some((status) => status === item.status)).length,
  }))
}

export function parseMembers(rows: unknown): MembershipRecord[] {
  const parsed = z.array(memberRow).safeParse(rows)
  if (!parsed.success) return []
  return parsed.data.map((row) => ({
    id: row.id,
    campaign_id: row.campaign_id,
    creator_id: row.creator_id,
    status: row.status,
    note: row.note,
    agreed_pay_paise: row.agreed_pay_paise,
    applied_at: row.applied_at,
    accepted_at: row.accepted_at,
    status_changed_at: row.status_changed_at,
    revision_feedback: row.revision_feedback,
    expected_release_at: null,
    created_at: row.created_at,
    updated_at: row.updated_at,
    delivery_note: row.delivery_note,
    delivery_path: row.delivery_path,
    submitted_at: row.submitted_at,
    revisions_used: row.revisions_used,
    payment_marked_at: row.payment_marked_at,
    payment_note: row.payment_note,
  }))
}

export function toBrandMembership(member: MembershipRecord, reviewWindowDays: number): BrandMembership {
  const submittedAt = member.submitted_at ?? null
  return {
    id: member.id,
    campaignId: member.campaign_id,
    creatorId: member.creator_id,
    status: member.status,
    note: member.note ?? "",
    agreedPayPaise: member.agreed_pay_paise ?? 0,
    revisionsUsed: member.revisions_used ?? 0,
    submittedAt,
    reviewDeadline: submittedAt ? new Date(Date.parse(submittedAt) + reviewWindowDays * day).toISOString() : null,
    deliveredDays: submittedAt && member.accepted_at ? Math.max(0, Math.round((Date.parse(submittedAt) - Date.parse(member.accepted_at)) / day)) : null,
    deliveryNote: member.delivery_note ?? null,
    deliveryPath: member.delivery_path ?? null,
    paymentMarkedAt: member.payment_marked_at ?? null,
  }
}

const creatorRow = z.object({
  user_id: z.uuid(),
  display_name: z.string(),
  photo_url: z.string(),
  bio: z.string(),
  city: z.string(),
  state: z.string(),
  niches: z.array(z.string()),
  languages: z.array(z.string()),
  content_formats: z.array(z.string()),
  instagram_followers: z.number().int(),
  starting_price_paise: z.number().int(),
  turnaround_days: z.number().int(),
  open_to_barter: z.boolean(),
  portfolio_links: z.array(z.string()),
}).strict()

export const creatorColumns = "user_id, display_name, photo_url, bio, city, state, niches, languages, content_formats, instagram_followers, starting_price_paise, turnaround_days, open_to_barter, portfolio_links"

export function parseCreator(row: unknown): (MockCreator & { id: string; photo: string }) | null {
  const parsed = creatorRow.safeParse(row)
  if (!parsed.success) return null
  const { user_id, photo_url, ...profile } = parsed.data
  return { ...profile, id: user_id, photo: photo_url }
}

const brandRow = z.object({
  user_id: z.uuid(),
  brand_name: z.string(),
  description: z.string(),
  category: z.string(),
  city: z.string().nullable(),
  state: z.string().nullable(),
  brand_stage: z.string().nullable(),
  founded_year: z.number().int().nullable(),
  ships_products: z.boolean(),
  preferred_languages: z.array(z.string()),
}).strict()

export const brandColumns = "user_id, brand_name, description, category, city, state, brand_stage, founded_year, ships_products, preferred_languages"

export function parseBrand(row: unknown): BrandRecord | null {
  const parsed = brandRow.safeParse(row)
  if (!parsed.success) return null
  return {
    ...parsed.data,
    city: parsed.data.city ?? "",
    state: parsed.data.state ?? "",
    brand_stage: parsed.data.brand_stage ?? "",
    founded_year: parsed.data.founded_year ?? 0,
  }
}
