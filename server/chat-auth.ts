import "server-only"
import { createAdminSupabase } from "@/server/admin-client"
import { ChatUserError } from "@/features/chat/errors"
import { createServerSupabase } from "@/lib/supabase/server"
import { z } from "zod"

export async function requireChatUser() {
  if (process.env.MESSAGING_ENABLED !== "true") throw new ChatUserError("Messaging is not enabled yet.")
  const db = await createServerSupabase()
  if (!db) throw new ChatUserError("Messaging setup is incomplete.")
  const { data: auth, error } = await db.auth.getUser()
  if (error || !auth.user || !auth.user.email_confirmed_at) throw new ChatUserError("Sign in with a verified account to use messages.")
  const { data, error: profileError } = await db.from("profiles").select("role").eq("id", auth.user.id).single()
  const parsed = z.object({ role: z.enum(["brand", "creator"]) }).safeParse(data)
  if (profileError || !parsed.success) throw new ChatUserError("This account cannot access messages.")
  return { db, userId: auth.user.id, role: parsed.data.role }
}
export type ChatContext = Awaited<ReturnType<typeof requireChatUser>>

export async function requireChatMember(context: ChatContext, conversationId: string) {
  const { data, error } = await context.db.from("chat_members").select("conversation_id").eq("conversation_id", conversationId).eq("user_id", context.userId).maybeSingle()
  if (error || !data) throw new ChatUserError("You cannot access this conversation.")
}

export async function requireChatRequestBudget(context: ChatContext) {
  const { error } = await createAdminSupabase().rpc("chat_check_rate", { actor: context.userId, operation: "requests", maximum: 600, seconds: 60 })
  if (error) throw new ChatUserError("Too many requests. Wait a moment and try again.")
}
