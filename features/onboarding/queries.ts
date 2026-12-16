import { z } from "zod"
import { connection } from "next/server"
import { routes } from "@/config/routes"
import { createServerSupabase } from "@/lib/supabase/server"

/** Who is signed in, and whether onboarding is already finished. Used by the pages only. */

const roleRow = z.object({ role: z.enum(["creator", "brand", "admin"]) }).strict()
const creatorDoneRow = z
  .object({ onboarding_completed: z.boolean(), display_name: z.string() })
  .strict()
const brandDoneRow = z.object({ onboarding_completed: z.boolean(), brand_name: z.string() }).strict()

export type OnboardingView =
  | { status: "signed_out" }
  | { status: "error" }
  | { status: "done"; role: "creator" | "brand" | "admin"; profileName: string | null; userId: string }
  | { status: "creator" }
  | { status: "brand" }

function finishedProfile(role: "creator" | "brand", row: unknown) {
  if (role === "brand") {
    const parsed = brandDoneRow.safeParse(row)
    if (!parsed.success) return null
    return { done: parsed.data.onboarding_completed, name: parsed.data.brand_name }
  }
  const parsed = creatorDoneRow.safeParse(row)
  if (!parsed.success) return null
  return { done: parsed.data.onboarding_completed, name: parsed.data.display_name }
}

export async function getOnboardingView(): Promise<OnboardingView> {
  // Session validation uses live cookies and token expiry; never prerender it.
  await connection()
  const supabase = await createServerSupabase()
  if (!supabase) return { status: "signed_out" }
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData.user) return { status: "signed_out" }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .maybeSingle()
  if (profileError) return { status: "error" }
  const parsedRole = roleRow.safeParse(profile)
  if (!parsedRole.success) return { status: "error" }
  if (parsedRole.data.role === "admin") return { status: "done", role: "admin", profileName: null, userId: userData.user.id }

  const isBrand = parsedRole.data.role === "brand"
  const table = isBrand ? "brand_profiles" : "creator_profiles"
  const columns = isBrand ? "onboarding_completed, brand_name" : "onboarding_completed, display_name"
  const { data: row, error: rowError } = await supabase
    .from(table)
    .select(columns)
    .eq("user_id", userData.user.id)
    .maybeSingle()
  if (rowError) return { status: "error" }
  if (!row) return isBrand ? { status: "brand" } : { status: "creator" }
  const finished = finishedProfile(parsedRole.data.role, row)
  if (!finished) return { status: "error" }
  if (finished.done) return { status: "done", role: parsedRole.data.role, profileName: finished.name, userId: userData.user.id }
  return isBrand ? { status: "brand" } : { status: "creator" }
}

/** Where a signed-in user should land. Unfinished onboarding always wins. */
export function routeForOnboardingView(view: OnboardingView) {
  if (view.status === "creator" || view.status === "brand") return routes.onboarding
  if (view.status === "signed_out") return routes.getStarted
  return routes.signedIn
}
