"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { createClient } from "@supabase/supabase-js"
import { paymentsOffMessage } from "@/config/payments"
import { routes } from "@/config/routes"
import { paymentsEnabled } from "@/server/app-settings"
import { AUTH_OTP_LENGTH, AUTH_PASSWORD_MAX, AUTH_PASSWORD_MIN } from "@/features/auth/constants"
import { allowAuthAttempt } from "@/features/auth/rate-limit"
import { deleteAuthUser } from "@/features/account/service"
import { signOutCurrentUser } from "@/features/auth/service"
import { billingSchema } from "@/features/brand/schemas"
import { campaignSession } from "@/features/campaigns/session"
import { payoutSchema } from "@/features/creator/schemas"
import { savePayoutDetails } from "@/features/creator/service"
import { publicSupabaseEnv } from "@/lib/supabase/env"
import { deleteAccountSchema, notificationPrefsSchema } from "@/lib/ui-schemas"

type Result = { ok: true; message: string } | { ok: false; message: string; needsCode?: boolean }

export async function saveNotificationPrefs(input: unknown): Promise<Result> {
  const parsed = notificationPrefsSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: "Check the notification switches and try again." }
  const session = await campaignSession()
  if (!session) return { ok: false, message: "Sign in to save notifications." }
  const { error } = await session.db.from("notification_preferences").upsert({ user_id: session.userId, ...parsed.data })
  if (error) return { ok: false, message: "Notifications could not be saved." }
  revalidatePath(routes.brandSettings)
  revalidatePath(routes.creatorSettings)
  return { ok: true, message: "Notification preferences saved." }
}

export async function saveBrandBilling(input: unknown): Promise<Result> {
  if (!(await paymentsEnabled())) return { ok: false, message: paymentsOffMessage }
  const parsed = billingSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the billing form." }
  const session = await campaignSession()
  if (!session) return { ok: false, message: "Sign in as a brand to save billing details." }
  const { error } = await session.db.from("brand_billing").upsert({
    user_id: session.userId,
    company_name: parsed.data.company,
    gstin: parsed.data.gst || null,
    address: parsed.data.address,
  })
  if (error) return { ok: false, message: "Billing details could not be saved." }
  revalidatePath(routes.brandSettings)
  return { ok: true, message: "Billing details saved." }
}

export async function saveCreatorPayout(input: unknown): Promise<Result> {
  if (!(await paymentsEnabled())) return { ok: false, message: paymentsOffMessage }
  const parsed = payoutSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the payout details." }
  const session = await campaignSession()
  if (!session) return { ok: false, message: "Sign in to save payout details." }
  if (!allowAuthAttempt(`payout:${session.userId}`)) return { ok: false, message: "Too many attempts. Try again in a few minutes." }
  const secret = parsed.data.method === "upi" ? parsed.data.upi_id : `${parsed.data.account_number}|${parsed.data.ifsc.toUpperCase()}`
  const last4 = (parsed.data.method === "upi" ? parsed.data.upi_id : parsed.data.account_number).slice(-4)
  const problem = await savePayoutDetails(session.userId, parsed.data.method, secret, last4)
  return problem ? { ok: false, message: problem } : { ok: true, message: "Payout details saved. Only the last 4 characters are shown again." }
}

const passwordChange = z.object({
  current: z.string().min(1).max(AUTH_PASSWORD_MAX),
  next: z.string().min(AUTH_PASSWORD_MIN).max(AUTH_PASSWORD_MAX),
  confirm: z.string(),
  code: z.string().regex(new RegExp(`^\\d{${AUTH_OTP_LENGTH}}$`)).optional(),
}).strict().refine((values) => values.next === values.confirm && values.current !== values.next)

export async function updateAccountPassword(input: unknown): Promise<Result> {
  const values = passwordChange.safeParse(input)
  if (!values.success) return { ok: false, message: "Enter your current password and a different matching new password." }
  const session = await campaignSession()
  if (!session) return { ok: false, message: "Sign in again before changing your password." }
  if (!allowAuthAttempt(`password:${session.userId}`)) return { ok: false, message: "Too many attempts. Try again in a few minutes." }
  const env = publicSupabaseEnv()
  const { data } = await session.db.auth.getUser()
  if (!env || !data.user?.email) return { ok: false, message: "Password sign-in is unavailable for this account." }
  const verifier = createClient(env.url, env.key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
  const verified = await verifier.auth.signInWithPassword({ email: data.user.email, password: values.data.current })
  if (verified.error || verified.data.user?.id !== session.userId) {
    return { ok: false, message: "Your current password could not be verified. If you use Google, set a password from the reset email." }
  }
  await verifier.auth.signOut({ scope: "local" })
  const { error } = await session.db.auth.updateUser({
    current_password: values.data.current,
    password: values.data.next,
    nonce: values.data.code,
  })
  if (!error) return { ok: true, message: "Password updated." }
  if (error.code === "reauthentication_needed") {
    const confirmation = await session.db.auth.reauthenticate()
    return confirmation.error
      ? { ok: false, message: "The verification code could not be sent." }
      : { ok: false, needsCode: true, message: "Enter the verification code sent to your email." }
  }
  if (error.code === "reauthentication_not_valid") return { ok: false, needsCode: true, message: "That code is invalid or expired." }
  return { ok: false, message: "Your password could not be changed." }
}

export async function resendAccountPasswordCode(): Promise<Result> {
  const session = await campaignSession()
  if (!session || !allowAuthAttempt(`password-code:${session.userId}`)) {
    return { ok: false, message: "A new code cannot be sent right now. Please try again later." }
  }
  const { error } = await session.db.auth.reauthenticate()
  return error ? { ok: false, message: "The verification code could not be sent." } : { ok: true, message: "A new verification code was sent." }
}

export async function deleteOwnAccount(input: unknown): Promise<Result> {
  const parsed = deleteAccountSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: "Type DELETE to confirm." }
  const session = await campaignSession()
  if (!session) return { ok: false, message: "Sign in again before deleting the account." }
  if (!allowAuthAttempt(`delete:${session.userId}`)) return { ok: false, message: "Too many attempts. Try again in a few minutes." }
  const problem = await deleteAuthUser(session.userId)
  if (problem) return { ok: false, message: problem }
  await signOutCurrentUser()
  return { ok: true, message: "Account deleted." }
}
