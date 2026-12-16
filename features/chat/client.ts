import { z } from "zod"
import { routes } from "@/config/routes"
import type { ChatResult } from "@/features/chat/types"

type Actions = typeof import("@/features/chat/actions")
const envelope = z.discriminatedUnion("ok", [z.object({ ok: z.literal(true), data: z.unknown() }), z.object({ ok: z.literal(false), error: z.string() })])

/** Independent fetch requests let sending bypass slow history/search/read-receipt work. */
export async function requestChat<K extends keyof Actions>(operation: K, input: unknown, fetcher: typeof fetch = fetch): Promise<Awaited<ReturnType<Actions[K]>>> {
  let result: ChatResult<unknown>
  try {
    const response = await fetcher(routes.chatOperation(operation), { method: "POST", credentials: "same-origin", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) })
    result = envelope.parse(await response.json())
  } catch { result = { ok: false, error: "Connection interrupted. Please retry your message." } }
  // This same-origin endpoint invokes the typed server operation; its inputs remain server-validated.
  return result as Awaited<ReturnType<Actions[K]>>
}
const operation = <K extends keyof Actions>(name: K) => (input: unknown) => requestChat(name, input)
export const refreshChatInbox = operation("refreshChatInbox")
export const fetchChatHistory = operation("fetchChatHistory")
export const sendMessage = operation("sendMessage")
export const beginAttachment = operation("beginAttachment")
export const finishAttachment = operation("finishAttachment")
export const downloadAttachment = operation("downloadAttachment")
export const markConversationRead = operation("markConversationRead")
export const reactToMessage = operation("reactToMessage")
export const saveChatPreferences = operation("saveChatPreferences")
export const startPrivateChat = operation("startPrivateChat")
export const searchMessages = operation("searchMessages")
export const fetchChatCampaign = operation("fetchChatCampaign")
export const findChatConversations = operation("findChatConversations")

/** FormData lets small voice notes upload, validate and commit with one authenticated request. */
export async function sendDraft(input: { id: string; conversationId: string; body: string }, files: File[], fetcher: typeof fetch = fetch): Promise<Awaited<ReturnType<Actions["sendMessage"]>>> {
  const form = new FormData()
  form.set("id", input.id); form.set("conversationId", input.conversationId); form.set("body", input.body)
  files.forEach(file => form.append("files", file))
  try {
    const response = await fetcher(routes.chatDraft, { method: "POST", credentials: "same-origin", cache: "no-store", body: form })
    return envelope.parse(await response.json()) as Awaited<ReturnType<Actions["sendMessage"]>>
  } catch { return { ok: false, error: "Connection interrupted. Please retry your message." } }
}

export const updateInbox = operation("updateInbox")
