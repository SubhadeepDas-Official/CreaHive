import "server-only"
import { connection } from "next/server"
import { requireChatUser } from "@/server/chat-auth"
import { loadChatInbox } from "@/features/chat/service"

/** Authenticated chat data must never use the mock dashboards' shared use-cache scope. */
export async function getChatBootstrap() {
  // Token expiry uses the clock. Wait for the request so prerender does not call Date.now().
  await connection()
  return loadChatInbox(await requireChatUser())
}
export function messagingConfigured() {
  return process.env.MESSAGING_ENABLED === "true" && !!process.env.SUPABASE_SERVICE_ROLE_KEY
}
