"use server"

/** Saves the signed-in creator's sample links. Brands never receive the blocked ones. */

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { socialPortfolioMessage } from "@/config/blocked-portfolio-hosts"
import { routes } from "@/config/routes"
import { campaignSession } from "@/features/campaigns/session"
import { updateAccountPassword } from "@/features/account/settings-actions"
import { portfolioLinkSchema } from "@/features/onboarding/schema-fields"

const linksSchema = z.array(portfolioLinkSchema).min(1).max(5)

/** Replaces sample links on the creator's own profile. */
export async function savePortfolioLinks(links: unknown) {
  const parsed = linksSchema.safeParse(links)
  if (!parsed.success) {
    return { ok: false as const, message: parsed.error.issues[0]?.message ?? socialPortfolioMessage }
  }
  if (new Set(parsed.data).size !== parsed.data.length) {
    return { ok: false as const, message: "Each sample link must be different." }
  }
  const session = await campaignSession()
  if (!session) return { ok: false as const, message: "Sign in to update your sample links." }
  const saved = await session.db
    .from("creator_profiles")
    .update({ portfolio_links: parsed.data })
    .eq("user_id", session.userId)
  if (saved.error) return { ok: false as const, message: socialPortfolioMessage }
  revalidatePath(routes.creatorProfile)
  revalidatePath(routes.brandExplore)
  return { ok: true as const, message: "Sample links saved." }
}

/** Brand password form sends `password`. The shared updater expects `next`. */
export async function changeCreatorPassword(input: unknown) {
  if (!input || typeof input !== "object") return updateAccountPassword(input)
  const body = input as Record<string, unknown>
  return updateAccountPassword({
    current: body.current,
    next: body.password,
    confirm: body.confirm,
    ...(typeof body.code === "string" && body.code ? { code: body.code } : {}),
  })
}
