"use server"

/** Marks the signed-in user's notices as read. Row security blocks every other user. */

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { routes } from "@/config/routes"
import { campaignSession } from "@/features/campaigns/session"

type Result = { ok: true; message: string } | { ok: false; message: string }

/** Marks every unread notice for the signed-in user. */
export async function markAllNotificationsRead(): Promise<Result> {
  const session = await campaignSession()
  if (!session) return { ok: false, message: "Sign in to update notifications." }
  const saved = await session.db
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", session.userId)
    .is("read_at", null)
  if (saved.error) return { ok: false, message: "Those notifications could not be updated." }
  revalidatePath(routes.brand, "layout")
  revalidatePath(routes.creator, "layout")
  return { ok: true, message: "All notifications marked read." }
}

/** Marks one notice the signed-in user owns. */
export async function markNotificationRead(id: string): Promise<Result> {
  if (!z.uuid().safeParse(id).success) return { ok: false, message: "That notification is not available." }
  const session = await campaignSession()
  if (!session) return { ok: false, message: "Sign in to update notifications." }
  const saved = await session.db
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", session.userId)
    .is("read_at", null)
  if (saved.error) return { ok: false, message: "That notification could not be updated." }
  revalidatePath(routes.brand, "layout")
  revalidatePath(routes.creator, "layout")
  return { ok: true, message: "Notification marked read." }
}
