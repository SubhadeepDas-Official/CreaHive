import { z } from "zod"
import { choiceListSchema, choiceSchema } from "@/lib/option-schema"
import { rupeesToPaise } from "@/lib/money"

export { choiceListSchema, choiceSchema, rupeesToPaise }

/** Shared checks for the creator and brand profile schemas. */

// Instagram, Facebook, X, YouTube, and LinkedIn are allowed sample links. Messaging apps stay blocked.
const blockedPortfolioHosts = ["tiktok.com", "t.me", "telegram.me", "wa.me", "whatsapp.com", "snapchat.com"]

/** Adds https:// when the person left the scheme off. An existing http or https link is left as typed. */
export function ensureHttps(value: string) {
  const trimmed = value.trim()
  if (trimmed === "" || /^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:"
  } catch {
    return false
  }
}

function isBlockedPortfolioHost(hostname: string) {
  return blockedPortfolioHosts.some((host) => hostname === host || hostname.endsWith(`.${host}`))
}

/** A public https link. Portfolio links cannot point at a social profile. */
export const httpsUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(isHttpsUrl, { message: "Use a link that starts with https://." })

function portfolioHostIsAllowed(value: string) {
  try {
    const url = new URL(value)
    if (url.protocol !== "https:") return true
    return !isBlockedPortfolioHost(url.hostname)
  } catch {
    // The https check already explains a broken link. Do not throw from here.
    return true
  }
}

export const portfolioLinkSchema = httpsUrlSchema.refine(portfolioHostIsAllowed, {
  message: "Use an Instagram, Facebook, Twitter, YouTube, or LinkedIn link.",
})

/** City shown on a public profile. Same rule for creators and brands. */
export const citySchema = z.string().trim().min(2).max(80)

const oldestFoundedYear = 1900
const latestStoredFoundedYear = 2100

/** A founding year. The form rejects a future year. The database allows up to 2100. */
export const foundedYearSchema = z
  .number()
  .int()
  .min(oldestFoundedYear)
  .max(latestStoredFoundedYear)
  .refine((year) => year <= new Date().getFullYear(), {
    message: "Enter a year up to this year, not a future year.",
  })

/** Turns "2020" into 2020. Anything else is left as text so the schema can reject it. */
export function wholeNumberFromText(value: string) {
  const trimmed = value.trim()
  if (!/^\d+$/.test(trimmed)) return trimmed
  return Number(trimmed)
}

/** Public name. An @ handle is rejected so the name is not a contact handle. */
export function publicNameSchema(min: number, max: number) {
  return z
    .string()
    .trim()
    .min(min)
    .max(max)
    .refine((value) => !value.includes("@"), { message: "Leave out @handles." })
}

export const instagramHandleSchema = z
  .string()
  .trim()
  .max(31)
  .transform((value) => value.replace(/^@/, ""))
  .pipe(
    z.string().regex(/^[A-Za-z0-9._]{1,30}$/, {
      message: "Enter the Instagram username, not a link or email.",
    }),
  )

/** Whole rupees. Multiply by 100 before saving starting_price_paise. */
export const startingPriceRupeesSchema = z.number().int().positive().max(10_000_000)
