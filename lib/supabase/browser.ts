import { createBrowserClient } from "@supabase/ssr"
import { publicSupabaseEnv } from "@/lib/supabase/env"

/** Browser Supabase client for the auth page. Returns null until env is set. */
export function createBrowserSupabase() {
  const env = publicSupabaseEnv()
  if (!env) return null
  return createBrowserClient(env.url, env.key)
}
