/** Remembers creator campaign choices in this browser, then asks the database when the id is real. */

import {
  campaignCreatorStatusLabels,
  campaignCreatorStatuses,
  type CampaignCreatorStatus,
} from "@/features/campaigns/campaign-status"
import {
  applyToCampaignAction,
  respondToInviteAction,
  withdrawApplicationAction,
} from "@/features/creator/actions"
import { creatorTone } from "@/features/creator/status-tone"
import type { MyCampaign } from "@/features/creator/types"

const STORAGE_KEY = "creahive-creator-memberships"

export type MembershipCard = Pick<
  MyCampaign,
  "id" | "href" | "title" | "brandName" | "payLabel" | "deadlineLabel"
>

type SavedMembership = {
  status: CampaignCreatorStatus
  note: string | null
  card: MembershipCard
}

const nextMessages: Record<"accepted" | "declined" | "withdrawn" | "applied", string> = {
  accepted: "Invite accepted. It is now under Active.",
  declined: "Invite declined. It is now under Declined/Expired.",
  withdrawn: "Application withdrawn. It is now under Declined/Expired.",
  applied: "Application sent. It is now under Applied.",
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/** Real campaigns stay as the server sent them. Sample ids can still remember a choice in this browser. */
export function mergeMyCampaigns(server: MyCampaign[]): MyCampaign[] {
  const saved = readMemberships()
  return server.map((campaign) => uuid.test(campaign.id) ? campaign : applySaved(campaign, saved[campaign.id]))
}

/** The saved status for one sample campaign. Real campaign ids always use the server. */
export function savedMembership(campaignId: string) {
  if (uuid.test(campaignId)) return null
  return readMemberships()[campaignId] ?? null
}

/** Accept, decline, withdraw, or apply. A real campaign id is also written to the database. */
export async function changeMembership(input: {
  card: MembershipCard
  next: "accepted" | "declined" | "withdrawn" | "applied"
  note?: string | null
}) {
  const result = await saveOnServer(input)
  if (!result.ok) return result
  if (uuid.test(input.card.id)) return { ok: true as const, message: nextMessages[input.next] }
  const saved = readMemberships()
  saved[input.card.id] = {
    status: input.next,
    note: input.note ?? saved[input.card.id]?.note ?? null,
    card: {
      id: input.card.id,
      href: input.card.href,
      title: input.card.title,
      brandName: input.card.brandName,
      payLabel: input.card.payLabel,
      deadlineLabel: input.card.deadlineLabel,
    },
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
  return { ok: true as const, message: nextMessages[input.next] }
}

async function saveOnServer(input: {
  card: MembershipCard
  next: "accepted" | "declined" | "withdrawn" | "applied"
  note?: string | null
}) {
  if (input.next === "applied") {
    return applyToCampaignAction(input.card.id, input.note ?? "")
  }
  if (input.next === "withdrawn") return withdrawApplicationAction(input.card.id)
  return respondToInviteAction(
    input.card.id,
    input.next === "accepted" ? "accept" : "decline",
  )
}

function applySaved(campaign: MyCampaign, saved: SavedMembership | undefined) {
  if (!saved) return campaign
  return { ...campaign, ...toCampaign(saved) }
}

function toCampaign(saved: SavedMembership): MyCampaign {
  return {
    ...saved.card,
    status: saved.status,
    statusLabel: campaignCreatorStatusLabels[saved.status],
    tone: creatorTone(saved.status),
  }
}

function readMemberships(): Record<string, SavedMembership> {
  if (typeof window === "undefined") return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    return membershipsFromUnknown(JSON.parse(raw))
  } catch {
    return {}
  }
}

function membershipsFromUnknown(value: unknown) {
  const saved: Record<string, SavedMembership> = {}
  if (!value || typeof value !== "object") return saved
  for (const [id, row] of Object.entries(value)) {
    const parsed = membershipFromUnknown(id, row)
    if (parsed) saved[id] = parsed
  }
  return saved
}

function membershipFromUnknown(id: string, value: unknown): SavedMembership | null {
  if (!value || typeof value !== "object") return null
  const row = value as Record<string, unknown>
  const card = row.card
  if (!isStatus(row.status) || !card || typeof card !== "object") return null
  const fields = card as Record<string, unknown>
  if (!isCard(id, fields)) return null
  const note = row.note
  return {
    status: row.status,
    note: typeof note === "string" ? note : null,
    card: {
      id,
      href: fields.href,
      title: fields.title,
      brandName: fields.brandName,
      payLabel: fields.payLabel,
      deadlineLabel: fields.deadlineLabel,
    },
  }
}

function isCard(id: string, fields: Record<string, unknown>): fields is MembershipCard {
  return (
    fields.id === id &&
    typeof fields.href === "string" &&
    typeof fields.title === "string" &&
    typeof fields.brandName === "string" &&
    typeof fields.payLabel === "string" &&
    typeof fields.deadlineLabel === "string"
  )
}

function isStatus(value: unknown): value is CampaignCreatorStatus {
  return (
    typeof value === "string" &&
    (campaignCreatorStatuses as readonly string[]).includes(value)
  )
}
