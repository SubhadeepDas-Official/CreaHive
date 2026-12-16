"use server"

/**
 * Creator campaign actions that already have a database function.
 * Demo campaign ids are not UUIDs, so those stay in the browser.
 */

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { routes } from "@/config/routes"
import { createServerSupabase } from "@/lib/supabase/server"

const campaignIdSchema = z.string().uuid()
const noteSchema = z.string().max(300)

type ActionResult =
  | { ok: true; saved: "database" | "browser" }
  | { ok: false; message: string }

/** Applies when the id is a real campaign. Demo ids are saved by the screen. */
export async function applyToCampaignAction(
  campaignId: string,
  note: string,
): Promise<ActionResult> {
  if (!campaignIdSchema.safeParse(campaignId).success) {
    return { ok: true, saved: "browser" }
  }
  const parsedNote = noteSchema.safeParse(note)
  if (!parsedNote.success) {
    return { ok: false, message: "The note must be 300 characters or less." }
  }
  return runCampaignFunction("apply_to_campaign", {
    campaign_id: campaignId,
    note: parsedNote.data.trim() || null,
  })
}

/** Withdraws an application that is still waiting. */
export async function withdrawApplicationAction(
  campaignId: string,
): Promise<ActionResult> {
  if (!campaignIdSchema.safeParse(campaignId).success) {
    return { ok: true, saved: "browser" }
  }
  return runCampaignFunction("withdraw_application", { campaign_id: campaignId })
}

/** Accepts or declines an invite. The database function is respond_to_invite. */
export async function respondToInviteAction(
  campaignId: string,
  decision: "accept" | "decline",
): Promise<ActionResult> {
  if (!campaignIdSchema.safeParse(campaignId).success) {
    return { ok: true, saved: "browser" }
  }
  return runCampaignFunction("respond_to_invite", {
    campaign_id: campaignId,
    decision,
  })
}

async function runCampaignFunction(
  name: "apply_to_campaign" | "withdraw_application" | "respond_to_invite",
  args: Record<string, string | null>,
): Promise<ActionResult> {
  const supabase = await createServerSupabase()
  if (!supabase) return { ok: false, message: "Sign in to update this campaign." }
  const { data } = await supabase.auth.getUser()
  if (!data.user) return { ok: false, message: "Sign in to update this campaign." }

  const { error } = await supabase.rpc(name, args)
  if (error) return { ok: false, message: publicError(error.message) }
  revalidatePath(routes.creatorCampaigns)
  revalidatePath(routes.creatorExplore)
  return { ok: true, saved: "database" }
}

function publicError(message: string) {
  if (/relation|syntax|permission denied|stack|duplicate key/i.test(message)) {
    return "That could not be saved. Try again."
  }
  return message.length > 180 ? "That could not be saved. Try again." : message
}
