import "server-only"

import { createServerSupabase } from "@/lib/supabase/server"

/** The signed-in Supabase client. Actions use this before they trust any id. */
export async function campaignSession() {
  const db = await createServerSupabase()
  if (!db) return null
  const { data } = await db.auth.getUser()
  if (!data.user) return null
  return { db, userId: data.user.id }
}
