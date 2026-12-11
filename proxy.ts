import type { NextRequest } from "next/server"
import { updateSession } from "@/lib/supabase/update-session"

/** Keep the Supabase session fresh. This is not the only auth check. */
export async function proxy(request: NextRequest) {
  return updateSession(request)
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|marketing/).*)"],
}
