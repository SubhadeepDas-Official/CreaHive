/** Workspace and message threads for one creator. */

import { campaignCreatorStatusLabels, type CampaignCreatorStatus } from "@/features/campaigns/campaign-status"
import { requirementLines, usageLabel } from "@/lib/profile-labels"
import { creatorTone } from "@/features/creator/status-tone"
import type {
  BrandRecord,
  CampaignRecord,
  Conversation,
  MembershipRecord,
  Workspace,
} from "@/features/creator/types"
import { NON_PAYMENT_WAIT_MS } from "@/features/creator/constants"
import { formatKolkataDate } from "@/lib/format"
import { formatPaise } from "@/lib/money"

type ChatLine = { id: string; from: "creator" | "brand"; body: string; sent_at: string }

export function mapWorkspace(
  campaign: CampaignRecord,
  brand: BrandRecord,
  membership: MembershipRecord,
  messages: ChatLine[],
  paymentsEnabled = false,
): Workspace {
  const closed = isClosed(membership.status)
  const payment = paymentCopy(membership, paymentsEnabled)
  return {
    id: campaign.id,
    title: campaign.title,
    brandName: brand.brand_name,
    status: membership.status,
    statusLabel: campaignCreatorStatusLabels[membership.status],
    tone: creatorTone(membership.status),
    brief: campaign.brief,
    deliverables: campaign.deliverables,
    dos: campaign.dos_and_donts,
    usageLabel: usageLabel(campaign.usage_rights),
    requirements: requirementLines(campaign),
    steps: stepsFor(membership.status, Boolean(membership.revision_feedback)),
    showUpload: membership.status === "accepted",
    uploadLabel: membership.status === "revision_requested" ? "Upload a new version" : "Upload your video",
    revisionNote: membership.status === "revision_requested" ? membership.revision_feedback : null,
    paymentTitle: payment.title,
    paymentBody: payment.body,
    releaseLabel: payment.release,
    canConfirmPayment: !paymentsEnabled && membership.status === "approved" && Boolean(membership.payment_marked_at),
    canReportNonPayment: unpaidLongEnough(membership, paymentsEnabled),
    messages: messages.map(toMessage),
    canReply: !closed,
  }
}

export function mapConversations(
  campaigns: CampaignRecord[],
  brands: BrandRecord[],
  memberships: MembershipRecord[],
  messages: Record<string, ChatLine[]>,
  unread: Set<string>,
): Conversation[] {
  return memberships.flatMap((membership) => {
    const thread = messages[membership.campaign_id]
    if (!thread) return []
    const campaign = campaigns.find((item) => item.id === membership.campaign_id)
    if (!campaign) return []
    const brand = brands.find((item) => item.user_id === campaign.brand_id)
    const last = thread[thread.length - 1]
    return [
      {
        id: membership.campaign_id,
        campaignId: membership.campaign_id,
        title: campaign.title,
        brandName: brand?.brand_name ?? "Brand",
        unread: unread.has(membership.campaign_id) ? 1 : 0,
        preview: last?.body ?? "",
        messages: thread.map(toMessage),
        canReply: !isClosed(membership.status),
      },
    ]
  })
}

function stepsFor(status: CampaignCreatorStatus, hasRevision: boolean) {
  if (status === "declined") return mark(["invited", "declined"], status)
  if (status === "withdrawn") return mark(["applied", "withdrawn"], status)
  if (status === "expired") return mark(["invited", "expired"], status)
  if (status === "invited") return mark(["invited", "accepted", "submitted", "approved", "paid"], status)
  const ids: CampaignCreatorStatus[] = ["applied", "accepted", "submitted"]
  if (hasRevision || status === "revision_requested") ids.push("revision_requested")
  ids.push("approved", "paid")
  return mark(ids, status)
}

function mark(ids: CampaignCreatorStatus[], current: CampaignCreatorStatus) {
  const index = ids.indexOf(current)
  return ids.map((id, position) => ({
    id,
    label: campaignCreatorStatusLabels[id],
    state: position < index ? "done" as const : position === index ? "current" as const : "upcoming" as const,
  }))
}

function paymentCopy(membership: MembershipRecord, paymentsEnabled: boolean) {
  const agreed = membership.agreed_pay_paise ? formatPaise(membership.agreed_pay_paise) : null
  if (!paymentsEnabled) return directPayCopy(membership, agreed)
  if (membership.status === "paid") {
    return { title: "Paid", body: "The payout was sent.", release: `Paid on ${formatKolkataDate(membership.status_changed_at)}` }
  }
  if (membership.status === "approved") {
    const when = membership.expected_release_at ? formatKolkataDate(membership.expected_release_at) : "soon"
    return { title: "Approved", body: agreed ? `${agreed} is queued.` : "Payout is queued.", release: `Expected release ${when}` }
  }
  if (membership.status === "revision_requested") {
    return { title: "On hold", body: "Payout stays on hold until the new version is approved.", release: null }
  }
  if (membership.status === "submitted") {
    return { title: "In review", body: "Waiting for the brand to review.", release: null }
  }
  if (membership.status === "accepted") {
    return {
      title: "Not due yet",
      body: agreed ? `${agreed} was agreed. It is released after approval.` : "Pay is agreed. It is released after approval.",
      release: null,
    }
  }
  return { title: "No payout", body: "This campaign is not in progress.", release: null }
}

function directPayCopy(membership: MembershipRecord, agreed: string | null) {
  if (membership.status === "paid") {
    return {
      title: "Payment confirmed",
      body: "You confirmed that the brand paid you directly.",
      release: `Confirmed on ${formatKolkataDate(membership.status_changed_at)}`,
    }
  }
  if (membership.status === "approved" && membership.payment_marked_at) {
    return {
      title: "Confirm payment received",
      body: agreed ? `${agreed} was agreed. Confirm only after the money arrives.` : "Confirm only after the money arrives.",
      release: null,
    }
  }
  if (membership.status === "approved" || membership.status === "accepted") {
    return {
      title: "Agreed pay",
      body: agreed
        ? `${agreed} was agreed. The brand pays you directly.`
        : "The brand pays you directly.",
      release: null,
    }
  }
  if (membership.status === "submitted" || membership.status === "revision_requested") {
    return { title: "Agreed pay", body: agreed ? `${agreed} was agreed.` : "Pay is agreed.", release: null }
  }
  return { title: "Agreed pay", body: "This campaign is not in progress.", release: null }
}

function unpaidLongEnough(membership: MembershipRecord, paymentsEnabled: boolean) {
  if (paymentsEnabled || membership.status !== "approved" || membership.payment_marked_at) return false
  const approvedAt = Date.parse(membership.status_changed_at)
  if (Number.isNaN(approvedAt)) return false
  return Date.now() - approvedAt >= NON_PAYMENT_WAIT_MS
}

function isClosed(status: CampaignCreatorStatus) {
  return status === "declined" || status === "withdrawn" || status === "expired"
}

function toMessage(message: ChatLine) {
  return { id: message.id, from: message.from, body: message.body, when: formatKolkataDate(message.sent_at) }
}
