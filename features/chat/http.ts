import "server-only"
import * as operations from "@/features/chat/actions"
import { limitedBody } from "@/features/chat/limited-body"
import { chatRequestAllowed } from "@/features/chat/http-policy"

/** Reuse the exact authenticated, validated and rate-limited actions without the browser action queue. */
export async function handleChatRequest(request: Request, operation: string) {
  const started = performance.now()
  const headers = { "Cache-Control": "private, no-store" }
  if (!chatRequestAllowed(request)) return Response.json({ ok: false, error: "This request is not allowed." }, { status: 403, headers })
  if (!Object.prototype.hasOwnProperty.call(operations, operation)) return Response.json({ ok: false, error: "Unknown messaging request." }, { status: 404, headers })
  try {
    const bytes = await limitedBody(request.body, 16_384)
    if (!bytes) return Response.json({ ok: false, error: "Messaging request is missing or too large." }, { status: 413, headers })
    const input: unknown = JSON.parse(new TextDecoder().decode(bytes))
    const result = await operations[operation as keyof typeof operations](input)
    return Response.json(result, { headers: { ...headers, "Server-Timing": `chat;dur=${(performance.now() - started).toFixed(1)}` } })
  } catch {
    return Response.json({ ok: false, error: "Couldn’t complete this messaging request. Please retry." }, { status: 400, headers })
  }
}
