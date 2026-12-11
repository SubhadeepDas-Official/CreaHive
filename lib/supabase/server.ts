import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { publicSupabaseEnv } from "@/lib/supabase/env"

/** Server Supabase client. Session cookies are written when an action calls it. */
export async function createServerSupabase() {
  const env = publicSupabaseEnv()
  if (!env) return null
  const cookieStore = await cookies()
  return createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        } catch {
          // A Server Component cannot set cookies. The proxy refresh does that.
        }
      },
    },
  })
}
