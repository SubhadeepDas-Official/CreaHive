import { creatorProfileSchema } from "@/features/onboarding/creator-profile-schema"
import { isOwnPublicImageUrl } from "@/features/onboarding/avatar"
import { AVATAR_BUCKET, LOGO_BUCKET, onboardingCopy } from "@/features/onboarding/constants"
import { brandProfileSchema } from "@/features/onboarding/brand-profile-schema"
import { rupeesToPaise } from "@/features/onboarding/schema-fields"
import { createServerSupabase } from "@/lib/supabase/server"

/** Saves a validated creator profile. Rupees become paise in this file only. */

export async function saveCreatorOnboarding(userId: string, input: unknown) {
  const parsed = creatorProfileSchema.safeParse(input)
  if (!parsed.success) return { ok: false as const, message: onboardingCopy.saveFailed }
  if (!isOwnPublicImageUrl(parsed.data.photo_url, userId, AVATAR_BUCKET)) {
    return { ok: false as const, message: onboardingCopy.photoFailed }
  }

  const supabase = await createServerSupabase()
  if (!supabase) return { ok: false as const, message: onboardingCopy.saveFailed }

  const { error } = await supabase.rpc("complete_creator_onboarding", {
    display_name: parsed.data.display_name,
    photo_url: parsed.data.photo_url,
    bio: parsed.data.bio,
    city: parsed.data.city,
    state: parsed.data.state,
    languages: parsed.data.languages,
    niches: parsed.data.niches,
    content_formats: parsed.data.content_formats,
    portfolio_links: parsed.data.portfolio_links,
    starting_price_paise: rupeesToPaise(parsed.data.starting_price),
    turnaround_days: parsed.data.turnaround_days,
    instagram_followers: parsed.data.instagram_followers,
    open_to_barter: parsed.data.open_to_barter,
    instagram_handle: parsed.data.instagram_handle,
  })
  if (error) return { ok: false as const, message: onboardingCopy.saveFailed }
  return { ok: true as const }
}

/** Saves a validated brand profile. The website stays in the private table. */

export async function saveBrandOnboarding(userId: string, input: unknown) {
  const parsed = brandProfileSchema.safeParse(input)
  if (!parsed.success) return { ok: false as const, message: onboardingCopy.saveFailed }
  if (!isOwnPublicImageUrl(parsed.data.logo_url, userId, LOGO_BUCKET)) {
    return { ok: false as const, message: onboardingCopy.photoFailed }
  }

  const supabase = await createServerSupabase()
  if (!supabase) return { ok: false as const, message: onboardingCopy.saveFailed }

  const { error } = await supabase.rpc("complete_brand_onboarding", {
    brand_name: parsed.data.brand_name,
    logo_url: parsed.data.logo_url,
    description: parsed.data.description,
    category: parsed.data.category,
    content_types: parsed.data.content_types,
    preferred_languages: parsed.data.preferred_languages,
    ships_products: parsed.data.ships_products,
    brand_stage: parsed.data.brand_stage,
    founded_year: parsed.data.founded_year,
    city: parsed.data.city,
    state: parsed.data.state,
    website_or_instagram: parsed.data.website_or_instagram,
  })
  if (error) return { ok: false as const, message: onboardingCopy.saveFailed }
  return { ok: true as const }
}
