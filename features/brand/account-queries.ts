import "server-only"

import { createServerSupabase } from "@/lib/supabase/server"
import type { BrandAccountProfile, BrandProfileFields } from "@/features/brand/types"

export async function getBrandAccountSession() {
  const db = await createServerSupabase()
  if (!db) return null
  const { data: { user }, error } = await db.auth.getUser()
  if (!user || error) return null
  const role = await db.from("profiles").select("role").eq("id", user.id).single()
  if (role.error || role.data.role !== "brand") return null
  return { db, user }
}

export async function getBrandAccountProfile(): Promise<BrandAccountProfile | null> {
  const session = await getBrandAccountSession()
  if (!session) return null
  const { db, user } = session
  const [profile, contact] = await Promise.all([
    db.from("brand_profiles")
      .select("brand_name,logo_url,description,category,city,state,brand_stage,founded_year,ships_products,content_types,preferred_languages")
      .eq("user_id", user.id).eq("onboarding_completed", true)
      .maybeSingle<BrandProfileFields & { logo_url: string }>(),
    db.from("brand_private").select("website_or_instagram").eq("user_id", user.id).maybeSingle(),
  ])
  if (profile.error || !profile.data || contact.error) return null
  const { logo_url: logoUrl, ...fields } = profile.data
  return {
    logoUrl,
    profile: { ...fields, website_or_instagram: contact.data?.website_or_instagram ?? "" },
    email: user.email ?? "",
    emailVerified: !!user.email_confirmed_at,
  }
}
