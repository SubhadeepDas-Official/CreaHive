import { authCopy } from "@/features/auth/constants"
import type { OtpPurpose } from "@/features/auth/schemas"
import type { AuthResult } from "@/features/auth/types"
import { getOnboardingView } from "@/features/onboarding/queries"
import { createServerSupabase } from "@/lib/supabase/server"

/** Supabase calls for login, signup, Google, reset, and email codes. */

function fail(message: string): AuthResult {
  return { ok: false, message }
}

function accountExists(): AuthResult {
  return { ok: false, message: authCopy.accountExists, popup: "account-exists" }
}

function invalidCredentials(): AuthResult {
  return { ok: false, message: authCopy.invalidCredentials, popup: "invalid-credentials" }
}

/** After a real session exists, unfinished profiles go to the onboarding form. */
async function nextAfterSession(): Promise<"home" | "onboarding"> {
  const view = await getOnboardingView()
  return view.status === "creator" || view.status === "brand" ? "onboarding" : "home"
}

async function supabaseOrFail() {
  const supabase = await createServerSupabase()
  if (!supabase) return { supabase: null, failure: fail(authCopy.notConfigured) }
  return { supabase, failure: null }
}

/** Checks email and password, then emails a Magic Link/OTP code. No session until that code is verified. */
export async function loginWithPassword(email: string, password: string): Promise<AuthResult> {
  const { supabase, failure } = await supabaseOrFail()
  if (!supabase) return failure
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error && /rate|seconds|too many/i.test(error.message)) return fail(authCopy.tooMany)
  if (error) return invalidCredentials()
  const otpError = await sendLoginOtp(supabase, email)
  // Drop the password session until the Magic Link/OTP code is verified.
  await supabase.auth.signOut()
  if (otpError && /rate|seconds|too many/i.test(otpError.message)) return fail(authCopy.tooMany)
  if (otpError) return fail(authCopy.generic)
  return { ok: true, next: "verify" }
}

export async function signUpWithPassword(
  email: string,
  password: string,
  role: "brand" | "creator",
  origin: string,
): Promise<AuthResult> {
  const { supabase, failure } = await supabaseOrFail()
  if (!supabase) return failure
  const redirectTo = `${origin}/auth/confirm`
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { role }, emailRedirectTo: redirectTo },
  })
  if (error) {
    // A confirmed email or Google account is already registered.
    if (/already|registered|exists/i.test(error.message)) return accountExists()
    return fail(authCopy.generic)
  }
  if (data.session) return { ok: true, next: await nextAfterSession() }
  // Confirm-email projects hide an existing account behind an empty identities list.
  if ((data.user?.identities ?? []).length === 0) return accountExists()
  return { ok: true, next: "verify" }
}

/** Ask Supabase to email a recovery OTP. Do not pass a redirect, or the mailer builds a link. */
export async function sendPasswordReset(email: string): Promise<AuthResult> {
  const { supabase, failure } = await supabaseOrFail()
  if (!supabase) return failure
  // No redirectTo: this flow uses the 6-digit {{ .Token }} on the Reset password template.
  const { error } = await supabase.auth.resetPasswordForEmail(email)
  if (error && !/not found|user/i.test(error.message)) return fail(authCopy.generic)
  return { ok: true, next: "verify" }
}

export async function verifyEmailCode(
  email: string,
  code: string,
  purpose: OtpPurpose,
): Promise<AuthResult> {
  const { supabase, failure } = await supabaseOrFail()
  if (!supabase) return failure
  const type = purpose === "signup" ? "signup" : purpose === "recovery" ? "recovery" : "email"
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type })
  if (error) return fail(authCopy.codeInvalid)
  if (purpose === "recovery") return { ok: true, next: "reset" }
  return { ok: true, next: await nextAfterSession() }
}

export async function resendSignupCode(email: string, origin: string): Promise<AuthResult> {
  const { supabase, failure } = await supabaseOrFail()
  if (!supabase) return failure
  const { error } = await sendSignupCode(supabase, email, `${origin}/auth/confirm`)
  if (error && /rate|seconds|too many/i.test(error.message)) return fail(authCopy.tooMany)
  return { ok: true, next: "verify" }
}

export async function resendLoginCode(email: string): Promise<AuthResult> {
  const { supabase, failure } = await supabaseOrFail()
  if (!supabase) return failure
  const error = await sendLoginOtp(supabase, email)
  if (error && /rate|seconds|too many/i.test(error.message)) return fail(authCopy.tooMany)
  if (error) return fail(authCopy.generic)
  return { ok: true, next: "verify" }
}

async function sendLoginOtp(
  supabase: NonNullable<Awaited<ReturnType<typeof createServerSupabase>>>,
  email: string,
) {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    // No emailRedirectTo: the Magic link/OTP template should show {{ .Token }}, not a link.
    options: { shouldCreateUser: false },
  })
  return error
}

async function sendSignupCode(
  supabase: NonNullable<Awaited<ReturnType<typeof createServerSupabase>>>,
  email: string,
  redirectTo: string,
) {
  return supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: redirectTo },
  })
}

/** Ends the signed-in browser session. */
export async function signOutCurrentUser() {
  const supabase = await createServerSupabase()
  if (!supabase) return
  await supabase.auth.signOut()
}

/** Saves the new password, then signs out so the user logs in again on the login screen. */
export async function saveNewPassword(password: string): Promise<AuthResult> {
  const { supabase, failure } = await supabaseOrFail()
  if (!supabase) return failure
  const { data } = await supabase.auth.getUser()
  if (!data.user) return fail("Enter the email code, then choose a new password.")
  const { error } = await supabase.auth.updateUser({ password })
  if (error) return fail(authCopy.generic)
  await supabase.auth.signOut()
  return { ok: true, next: "login" }
}

export async function startGoogleSignIn(origin: string, intent: "login" | "signup"): Promise<AuthResult> {
  const { supabase, failure } = await supabaseOrFail()
  if (!supabase) return failure
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/confirm?intent=${intent}`,
      queryParams: { prompt: "select_account" },
      skipBrowserRedirect: true,
    },
  })
  if (error || !data.url) return fail(authCopy.googleFailed)
  return { ok: true, next: "google", url: data.url }
}
