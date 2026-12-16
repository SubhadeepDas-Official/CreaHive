"use server"

import { createClient } from "@supabase/supabase-js"
import { publicSupabaseEnv } from "@/lib/supabase/env"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { routes } from "@/config/routes"
import { getBrandAccountSession } from "@/features/brand/account-queries"
import { AUTH_OTP_LENGTH, AUTH_PASSWORD_MAX, AUTH_PASSWORD_MIN } from "@/features/auth/constants"
import { allowAuthAttempt } from "@/features/auth/rate-limit"
import { storeProfileImage } from "@/features/onboarding/avatar"
import { brandProfileSchema } from "@/features/onboarding/brand-profile-schema"
import { LOGO_BUCKET } from "@/features/onboarding/constants"
import { saveBrandOnboarding } from "@/features/onboarding/service"
import type { BrandAccountResult } from "@/features/brand/types"

export async function updateBrandAccountProfile(form: FormData): Promise<BrandAccountResult> {
  const session = await getBrandAccountSession()
  if (!session) return { ok: false, message: "Sign in as a brand to edit your profile." }
  const { user, db } = session
  if (!allowAuthAttempt(`brand-profile:${user.id}`)) {
    return { ok: false, message: "Too many profile changes. Try again in a few minutes." }
  }

  let input: unknown
  try {
    const fields = form.get("fields")
    if (typeof fields !== "string") throw new Error()
    input = JSON.parse(fields)
  } catch {
    return { ok: false, message: "The profile details could not be read." }
  }
  const parsed = brandProfileSchema.omit({ logo_url: true }).safeParse(input)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return { ok: false, message: `${String(issue.path[0] ?? "Profile").replaceAll("_", " ")}: ${issue.message}` }
  }

  const current = await db.from("brand_profiles").select("logo_url").eq("user_id", user.id)
    .eq("onboarding_completed", true).maybeSingle()
  if (current.error || !current.data) return { ok: false, message: "Your brand profile could not be loaded." }

  const file = form.get("logo")
  let logo = current.data.logo_url
  if (file instanceof File && file.size) {
    const uploaded = await storeProfileImage(user.id, LOGO_BUCKET, file)
    if (typeof uploaded === "string") return { ok: false, message: uploaded }
    logo = uploaded.url
  }
  const saved = await saveBrandOnboarding(user.id, { ...parsed.data, logo_url: logo })
  if (!saved.ok) return saved

  revalidatePath(routes.brand, "layout")
  return { ok: true }
}

const passwordChange = z.object({
  current: z.string().min(1).max(AUTH_PASSWORD_MAX),
  password: z.string().min(AUTH_PASSWORD_MIN).max(AUTH_PASSWORD_MAX),
  confirm: z.string(),
  code: z.string().regex(new RegExp(`^\\d{${AUTH_OTP_LENGTH}}$`)).optional(),
}).strict().refine(values => values.password === values.confirm && values.current !== values.password)

export async function updateBrandPassword(input: unknown): Promise<BrandAccountResult> {
  const values = passwordChange.safeParse(input)
  if (!values.success) return { ok: false, message: "Enter your current password and matching, different new passwords." }
  const session = await getBrandAccountSession()
  if (!session) return { ok: false, message: "Sign in again before changing your password." }
  if (!allowAuthAttempt(`brand-password:${session.user.id}`)) {
    return { ok: false, message: "Too many attempts. Try again in a few minutes." }
  }
  const env = publicSupabaseEnv()
  if (!env || !session.user.email) return { ok: false, message: "Password sign-in is unavailable for this account." }
  // Confirm the current password even when the provider's optional requirement is off.
  // The verification session never replaces the dashboard's authenticated session.
  const verifier = createClient(env.url, env.key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
  const verified = await verifier.auth.signInWithPassword({ email: session.user.email, password: values.data.current })
  if (verified.error || verified.data.user?.id !== session.user.id) {
    return { ok: false, message: "Your current password could not be verified. If you sign in with Google, use password recovery to set a password." }
  }
  await verifier.auth.signOut({ scope: "local" })
  const attributes = {
    current_password: values.data.current,
    password: values.data.password,
    nonce: values.data.code,
  }
  const { error } = await session.db.auth.updateUser(attributes)
  if (!error) return { ok: true }
  if (error.code === "reauthentication_needed") {
    const confirmation = await session.db.auth.reauthenticate()
    return confirmation.error
      ? { ok: false, message: "The verification code could not be sent. Please try again." }
      : { ok: false, needsCode: true, message: "Enter the verification code sent to your email." }
  }
  if (error.code === "reauthentication_not_valid") {
    return { ok: false, needsCode: true, message: "That code is invalid or expired. Try again or request a new code." }
  }
  if (error.code === "invalid_credentials") return { ok: false, message: "Your current password is incorrect." }
  if (error.code === "weak_password") return { ok: false, message: "Choose a stronger password and try again." }
  return { ok: false, message: "Your password could not be changed. Check your current password or use password recovery." }
}

export async function resendBrandPasswordCode(): Promise<BrandAccountResult> {
  const session = await getBrandAccountSession()
  if (!session || !allowAuthAttempt(`brand-password-code:${session.user.id}`)) {
    return { ok: false, message: "A new code cannot be sent right now. Please try again later." }
  }
  const { error } = await session.db.auth.reauthenticate()
  return error ? { ok: false, message: "The verification code could not be sent." } : { ok: true }
}
