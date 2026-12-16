import "server-only"
import { createChatAction } from "@/server/create-chat-action"
import { inlineDraftInput } from "@/features/chat/schemas"
import { sendInlineDraft } from "@/features/chat/service"
import { chatRequestAllowed } from "@/features/chat/http-policy"
import { limitedBody } from "@/features/chat/limited-body"
import { CHAT_INLINE_MAX } from "@/features/chat/constants"

const send = createChatAction(inlineDraftInput, sendInlineDraft, { rateLimit: "operation" })

/** Small attachments avoid repeated authentication and Storage download-validation roundtrips. */
export async function handleChatDraft(request: Request) {
  const headers = { "Cache-Control": "private, no-store" }
  if (!chatRequestAllowed(request, "multipart/form-data")) return Response.json({ ok: false, error: "This request is not allowed." }, { status: 403, headers })
  try {
    const bytes = await limitedBody(request.body, CHAT_INLINE_MAX + 32_768)
    if (!bytes) return Response.json({ ok: false, error: "Attachments are too large." }, { status: 413, headers })
    const form = await new Response(bytes, { headers: { "Content-Type": request.headers.get("content-type")! } }).formData()
    if ([...form.keys()].some(key => !["id", "conversationId", "body", "files"].includes(key)) || ["id", "conversationId", "body"].some(key => form.getAll(key).length !== 1)) return Response.json({ ok: false, error: "Invalid message request." }, { status: 400, headers })
    const result = await send({ id: form.get("id"), conversationId: form.get("conversationId"), body: form.get("body"), files: form.getAll("files") })
    return Response.json(result, { headers })
  } catch { return Response.json({ ok: false, error: "Couldn’t send the attachment. Please retry." }, { status: 400, headers }) }
}
