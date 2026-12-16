import { z } from "zod"
import { requireChatUser } from "@/server/chat-auth"
import { openChatAudio } from "@/features/chat/service"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" }
  const id = z.uuid().safeParse((await params).id)
  if (!id.success || request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 404, headers })
  try {
    const context = await requireChatUser()
    const range = request.headers.get("range")
    const { upstream, mime } = await openChatAudio(context, id.data, range, request.signal)
    const media = new Headers(headers)
    media.set("Content-Type", mime)
    for (const name of ["accept-ranges", "content-range", "content-length"]) {
      const value = upstream.headers.get(name)
      if (value) media.set(name, value)
    }
    return new Response(upstream.body, { status: upstream.status, headers: media })
  } catch {
    return new Response(null, { status: 404, headers })
  }
}
