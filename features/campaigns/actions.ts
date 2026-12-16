"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { paymentsOffMessage } from "@/config/payments"
import { routes } from "@/config/routes"
import { paymentsEnabled } from "@/server/app-settings"
import { campaignPayPaise, createCampaignSchema } from "@/features/campaigns/campaign-schema"
import { publicDatabaseError } from "@/features/campaigns/public-error"
import { campaignSession } from "@/features/campaigns/session"
import { prepareDelivery, signDelivery, storedDelivery } from "@/features/campaigns/service"

type ActionResult = { ok: true; message: string; id?: string } | { ok: false; message: string }
const idSchema = z.uuid()

/** Saves a draft the signed-in brand owns. Pay is calculated here, never trusted from a hidden field. */
export async function saveCampaignDraft(input: unknown, campaignId?: string): Promise<ActionResult> {
  const parsed = createCampaignSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form and try again." }
  const session = await campaignSession()
  if (!session) return { ok: false, message: "Sign in as a brand to save a campaign." }
  const values = parsed.data
  const row = {
    title: values.title,
    brief: values.brief,
    deliverables: values.deliverables,
    dos_and_donts: values.dos_and_donts?.trim() ? values.dos_and_donts.trim() : null,
    usage_rights: values.usage_rights,
    product_provided: values.product_provided,
    pay_per_creator_paise: campaignPayPaise(values.pay_per_creator_rupees),
    spots_total: values.spots_total,
    min_followers: values.min_followers,
    required_niches: values.required_niches,
    required_languages: values.required_languages,
    apply_deadline: values.apply_deadline,
    content_due_days: values.content_due_days,
    revision_rounds: values.revision_rounds,
    review_window_days: values.review_window_days,
  }
  if (campaignId && !idSchema.safeParse(campaignId).success) {
    return { ok: false, message: "This sample campaign is not in your account." }
  }
  const write = campaignId
    ? await session.db.from("campaigns").update(row).eq("id", campaignId).eq("brand_id", session.userId).select("id").maybeSingle()
    : await session.db.from("campaigns").insert({ ...row, brand_id: session.userId }).select("id").single()
  if (write.error || !write.data) return { ok: false, message: publicDatabaseError(write.error?.message ?? "That draft could not be saved.") }
  revalidatePath(routes.brand, "layout")
  return { ok: true, message: "Draft saved.", id: write.data.id }
}

export async function publishCampaign(campaignId: string) {
  const takingPayment = await paymentsEnabled()
  return run(
    "publish_campaign",
    { campaign_id: campaignId },
    takingPayment
      ? "Campaign published. It goes live after the payment is confirmed."
      : "Campaign published. It is live.",
  )
}

export async function closeCampaign(campaignId: string) {
  return run("close_campaign", { campaign_id: campaignId }, "Campaign closed. New applications are stopped.")
}

export async function inviteCreator(campaignId: string, creatorId: string) {
  if (!idSchema.safeParse(creatorId).success) return { ok: false as const, message: "Choose a creator from your account." }
  return run("invite_to_campaign", { campaign_id: campaignId, creator_id: creatorId }, "Invite sent.")
}

export async function decideApplication(campaignId: string, creatorId: string, decision: "accept" | "decline") {
  if (!idSchema.safeParse(creatorId).success) return { ok: false as const, message: "Choose a creator from your account." }
  return run("decide_application", { campaign_id: campaignId, creator_id: creatorId, decision }, decision === "accept" ? "Creator accepted." : "Application declined.")
}

export async function reviewDelivery(campaignId: string, creatorId: string, decision: "approve" | "revision", feedback = "") {
  if (!idSchema.safeParse(creatorId).success) return { ok: false as const, message: "This submission is not in your account." }
  return run(
    "review_delivery",
    { campaign_id: campaignId, creator_id: creatorId, decision, feedback },
    decision === "approve" ? "Video approved." : "Revision requested.",
  )
}

export async function requestFunding(campaignId: string, utr: string) {
  if (!(await paymentsEnabled())) return { ok: false as const, message: paymentsOffMessage }
  return run("request_campaign_funding", { campaign_id: campaignId, utr }, "Payment reference saved. The campaign goes live after Creahive confirms it.")
}

/** The brand records a direct payment. The creator confirms before the status becomes paid. */
export async function markCreatorPaid(campaignId: string, creatorId: string, note: string) {
  const cleaned = note.trim()
  if (cleaned.length > 200) return { ok: false as const, message: "The payment note must be 200 characters or less." }
  if (!idSchema.safeParse(creatorId).success) return { ok: false as const, message: "Choose a creator from your account." }
  return run(
    "brand_mark_creator_paid",
    { campaign_id: campaignId, creator_id: creatorId, note: cleaned },
    "Marked as paid. The creator confirms after the money arrives.",
  )
}

export async function confirmPaymentReceived(campaignId: string) {
  return run("creator_confirm_payment", { campaign_id: campaignId }, "Payment confirmed.")
}

export async function reportNonPayment(campaignId: string, note: string) {
  const cleaned = note.trim()
  if (cleaned.length < 1 || cleaned.length > 1000) {
    return { ok: false as const, message: "Describe the problem in 1000 characters or less." }
  }
  return run("creator_report_non_payment", { campaign_id: campaignId, note: cleaned }, "Creahive has the report.")
}

export async function reportPaymentProblem(campaignId: string, note: string) {
  const cleaned = note.trim()
  if (cleaned.length < 1 || cleaned.length > 1000) {
    return { ok: false as const, message: "Describe the problem in 1000 characters or less." }
  }
  return run("creator_report_payment_problem", { campaign_id: campaignId, note: cleaned }, "The problem was sent to Creahive.")
}

/** Prepares a private video upload for a creator who can submit on this campaign. */
export async function beginDeliveryUpload(campaignId: string, mime: string, bytes: number): Promise<ActionResult & { path?: string; token?: string }> {
  if (!idSchema.safeParse(campaignId).success) return { ok: false, message: "This sample campaign cannot take a video." }
  const session = await campaignSession()
  if (!session) return { ok: false, message: "Sign in to upload a video." }
  const member = await session.db.from("campaign_creators").select("status").eq("campaign_id", campaignId).eq("creator_id", session.userId).maybeSingle()
  if (member.error || !member.data || !["accepted", "revision_requested"].includes(member.data.status)) {
    return { ok: false, message: "You can upload after the brand accepts you, or when they ask for a revision." }
  }
  try {
    const prepared = await prepareDelivery(session.userId, campaignId, mime, bytes)
    return { ok: true, message: "Upload ready.", ...prepared }
  } catch (error) {
    const code = error instanceof Error ? error.message : ""
    if (code === "type") return { ok: false, message: "Use an mp4, mov, or webm video." }
    if (code === "size") return { ok: false, message: "That video is over 100 MB." }
    return { ok: false, message: "Video upload is not available right now. Try again shortly." }
  }
}

export async function submitDelivery(campaignId: string, note: string, path: string) {
  if (!idSchema.safeParse(campaignId).success) return { ok: false as const, message: "This sample campaign cannot take a video." }
  const session = await campaignSession()
  if (!session) return { ok: false as const, message: "Sign in to submit a video." }
  if (!path.startsWith(`${session.userId}/${campaignId}/`)) return { ok: false, message: "That video could not be checked." }
  try {
    await storedDelivery(path)
  } catch (error) {
    const code = error instanceof Error ? error.message : ""
    if (code === "too large") return { ok: false as const, message: "That video is over 100 MB." }
    if (code === "not a video") return { ok: false as const, message: "That file is not an mp4, mov, or webm video." }
    if (code === "invalid name") return { ok: false as const, message: "That video could not be checked." }
    return { ok: false as const, message: "The video did not finish uploading. Try again." }
  }
  return run("submit_delivery", { campaign_id: campaignId, note, delivery_path: path }, "Video submitted.")
}

export async function deliveryUrl(campaignId: string, creatorId: string) {
  if (!idSchema.safeParse(campaignId).success || !idSchema.safeParse(creatorId).success) {
    return { ok: false as const, message: "This video is not available." }
  }
  const session = await campaignSession()
  if (!session) return { ok: false as const, message: "Sign in to watch this video." }
  const row = await session.db.from("campaign_creators").select("delivery_path").eq("campaign_id", campaignId).eq("creator_id", creatorId).maybeSingle()
  if (row.error || !row.data?.delivery_path) return { ok: false, message: "This video is not available." }
  try {
    const url = await signDelivery(row.data.delivery_path)
    return { ok: true as const, message: "Ready.", url }
  } catch {
    return { ok: false as const, message: "This video could not be opened." }
  }
}

async function run(name: "publish_campaign" | "close_campaign" | "invite_to_campaign" | "decide_application" | "review_delivery" | "request_campaign_funding" | "submit_delivery" | "brand_mark_creator_paid" | "creator_confirm_payment" | "creator_report_payment_problem" | "creator_report_non_payment", args: Record<string, string>, success: string): Promise<ActionResult> {
  const campaignId = args.campaign_id
  if (!idSchema.safeParse(campaignId).success) return { ok: false, message: "This sample campaign is not in your account." }
  const session = await campaignSession()
  if (!session) return { ok: false, message: "Sign in to update this campaign." }
  const { error } = await session.db.rpc(name, args)
  if (error) return { ok: false, message: publicDatabaseError(error.message) }
  revalidatePath(routes.brand, "layout")
  revalidatePath(routes.creator, "layout")
  return { ok: true, message: success }
}
