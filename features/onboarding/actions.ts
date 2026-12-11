"use server"

import { headers } from "next/headers"
import { z } from "zod"
import { allowAuthAttempt } from "@/features/auth/rate-limit"
import { storeProfileImage } from "@/features/onboarding/avatar"
import { brandInputErrors, draftToBrandInput, readBrandDraft } from "@/features/onboarding/brand-draft"
import { onboardingCopy, profileImageBuckets } from "@/features/onboarding/constants"
import { creatorInputErrors, draftToCreatorInput, readCreatorDraft } from "@/features/onboarding/creator-draft"
import { saveBrandOnboarding, saveCreatorOnboarding } from "@/features/onboarding/service"
import { createServerSupabase } from "@/lib/supabase/server"

/** Onboarding writes. The browser never receives a service-role key. */

export type OnboardingResult =
  | { ok: true; url?: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> }

async function userIdWithRole(role: "creator" | "brand") {
  const supabase = await createServerSupabase()
  if (!supabase) return null
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) return null
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle()
  if (profile?.role !== role) return null
  return data.user.id
}

async function requestKey(action: string) {
  const headerStore = await headers()
  const forwarded = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim()
  return `${action}:${forwarded || "local"}`
}

const imageBucketSchema = z.enum(profileImageBuckets)

export async function uploadOnboardingImage(formData: FormData): Promise<OnboardingResult> {
  if (!allowAuthAttempt(await requestKey("image"))) {
    return { ok: false, message: "Too many uploads. Wait a few minutes and try again." }
  }
  const bucket = imageBucketSchema.safeParse(formData.get("bucket"))
  if (!bucket.success) return { ok: false, message: onboardingCopy.photoWrongType }
  const role = bucket.data === "avatars" ? "creator" : "brand"
  const userId = await userIdWithRole(role)
  if (!userId) return { ok: false, message: onboardingCopy.photoFailed }
  const file = formData.get("image")
  if (!(file instanceof File)) return { ok: false, message: onboardingCopy.photoWrongType }
  const stored = await storeProfileImage(userId, bucket.data, file)
  if (typeof stored === "string") return { ok: false, message: stored }
  return { ok: true, url: stored.url }
}

export async function completeCreatorOnboarding(input: unknown): Promise<OnboardingResult> {
  if (!allowAuthAttempt(await requestKey("onboarding"))) {
    return { ok: false, message: "Too many attempts. Wait a few minutes and try again." }
  }
  const userId = await userIdWithRole("creator")
  if (!userId) return { ok: false, message: onboardingCopy.saveFailed }
  const draft = readCreatorDraft(input)
  if (!draft) return { ok: false, message: onboardingCopy.saveFailed }
  const fieldErrors = creatorInputErrors(draft)
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: onboardingCopy.saveFailed, fieldErrors }
  }
  const saved = await saveCreatorOnboarding(userId, draftToCreatorInput(draft))
  if (!saved.ok) return { ok: false, message: saved.message }
  return { ok: true }
}

export async function completeBrandOnboarding(input: unknown): Promise<OnboardingResult> {
  if (!allowAuthAttempt(await requestKey("brand-onboarding"))) {
    return { ok: false, message: "Too many attempts. Wait a few minutes and try again." }
  }
  const userId = await userIdWithRole("brand")
  if (!userId) return { ok: false, message: onboardingCopy.saveFailed }
  const draft = readBrandDraft(input)
  if (!draft) return { ok: false, message: onboardingCopy.saveFailed }
  const fieldErrors = brandInputErrors(draft)
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: onboardingCopy.saveFailed, fieldErrors }
  }
  const saved = await saveBrandOnboarding(userId, draftToBrandInput(draft))
  if (!saved.ok) return { ok: false, message: saved.message }
  return { ok: true }
}
