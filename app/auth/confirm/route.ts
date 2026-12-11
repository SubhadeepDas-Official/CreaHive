import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { routes } from "@/config/routes"
import { signupRoleCookie } from "@/features/auth/constants"
import { getOnboardingView, routeForOnboardingView } from "@/features/onboarding/queries"
import { createServerSupabase } from "@/lib/supabase/server"

/** Finish a Google redirect or an email link, then return to a same-site page. */

const emailOtpTypes = ["signup", "invite", "magiclink", "recovery", "email_change", "email"] as const

function isEmailOtpType(value: string | null): value is (typeof emailOtpTypes)[number] {
  return emailOtpTypes.some((type) => type === value)
}

function accountAlreadyExists(requestUrl: URL) {
  const detail = [
    requestUrl.searchParams.get("error_description"),
    requestUrl.searchParams.get("error_code"),
    requestUrl.searchParams.get("error"),
  ]
    .filter(Boolean)
    .join(" ")
  return /already|exist|registered/i.test(detail)
}

type AuthClient = NonNullable<Awaited<ReturnType<typeof createServerSupabase>>>

/** Saves the brand or creator choice for a Google signup that just created the account. */
async function applySignupRole(supabase: AuthClient, cookieStore: Awaited<ReturnType<typeof cookies>>) {
  const role = cookieStore.get(signupRoleCookie)?.value
  if (role !== "brand" && role !== "creator") return
  await supabase.auth.updateUser({ data: { role } })
  cookieStore.delete(signupRoleCookie)
}

/** A saved brand or creator profile means this Google account is already registered. */
async function alreadyHasProfile(supabase: AuthClient, userId: string) {
  const [brand, creator] = await Promise.all([
    supabase.from("brand_profiles").select("user_id").eq("user_id", userId).maybeSingle(),
    supabase.from("creator_profiles").select("user_id").eq("user_id", userId).maybeSingle(),
  ])
  return Boolean(brand.data || creator.data)
}

/** True only for a Google account this sign-in just created. An older account is not fresh. */
function isFreshGoogleOnly(user: {
  created_at: string
  last_sign_in_at?: string | null
  identities?: { provider: string }[] | null
}) {
  const created = Date.parse(user.created_at)
  const signedIn = Date.parse(user.last_sign_in_at ?? "")
  if (!Number.isFinite(created) || Date.now() - created > 2 * 60 * 1000) return false
  if (Number.isFinite(signedIn) && signedIn - created >= 15_000) return false
  const providers = user.identities ?? []
  return providers.length > 0 && providers.every((identity) => identity.provider === "google")
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const supabase = await createServerSupabase()
  if (!supabase) return NextResponse.redirect(new URL(routes.getStarted, url.origin))

  if (accountAlreadyExists(url)) {
    return NextResponse.redirect(new URL(`${routes.getStarted}?notice=exists`, url.origin))
  }

  const code = url.searchParams.get("code")
  const tokenHash = url.searchParams.get("token_hash")
  const type = url.searchParams.get("type")
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (error && /already|exist|registered/i.test(error.message)) {
      return NextResponse.redirect(new URL(`${routes.getStarted}?notice=exists`, url.origin))
    }
  } else if (tokenHash && isEmailOtpType(type)) {
    await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
  }

  const cookieStore = await cookies()
  const intent = url.searchParams.get("intent")
  if (intent === "login") {
    cookieStore.delete(signupRoleCookie)
    const { data: userData } = await supabase.auth.getUser()
    if (userData.user && isFreshGoogleOnly(userData.user)) {
      const { data: removed, error: removeError } = await supabase.rpc("cancel_accidental_google_signup")
      if (removed === true || removeError) {
        await supabase.auth.signOut()
        return NextResponse.redirect(new URL(`${routes.getStarted}?notice=no-account`, url.origin))
      }
    }
  } else if (intent === "signup") {
    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user
    const existing = user ? !isFreshGoogleOnly(user) || (await alreadyHasProfile(supabase, user.id)) : false
    if (existing) {
      cookieStore.delete(signupRoleCookie)
      await supabase.auth.signOut()
      return NextResponse.redirect(new URL(`${routes.getStarted}?notice=exists`, url.origin))
    }
    await applySignupRole(supabase, cookieStore)
  } else {
    await applySignupRole(supabase, cookieStore)
  }

  const view = await getOnboardingView()
  return NextResponse.redirect(new URL(routeForOnboardingView(view), url.origin))
}
