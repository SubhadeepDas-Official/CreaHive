import type { NextRequest } from "next/server"
import { updateSession } from "@/lib/supabase/update-session"

/** Chat handlers verify/refresh their own session, avoiding a duplicate auth network roundtrip. */
export async function proxy(request: NextRequest) {
  return updateSession(request)
}

export const config = {
  matcher: ["/((?!api/chat/|_next/static|_next/image|favicon.ico|marketing/|chat-voice-recorder\\.js$).*)"],
}
