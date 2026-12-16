import "server-only"

import { cache } from "react"
import { createServerSupabase } from "@/lib/supabase/server"

/**
 * The one read of app_settings.payments_enabled.
 * A missing row or a failed read keeps payments off.
 */
export const paymentsEnabled = cache(async function paymentsEnabled() {
  const db = await createServerSupabase()
  if (!db) return false
  const { data, error } = await db
    .from("app_settings")
    .select("payments_enabled")
    .eq("singleton", true)
    .maybeSingle()
  if (error || data?.payments_enabled !== true) return false
  return true
})
