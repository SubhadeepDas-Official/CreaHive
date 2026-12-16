import "server-only"
import { ChatUserError } from "@/features/chat/errors"
import { createClient } from "@supabase/supabase-js"
import { publicSupabaseEnv } from "@/lib/supabase/env"

/** Import only from server infrastructure or feature service.ts after authorization. */
export function createAdminSupabase() {
  const env = publicSupabaseEnv()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!env || !key) throw new ChatUserError("Messaging setup is incomplete.")
  return createClient(env.url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
}
