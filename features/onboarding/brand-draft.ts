import { brandAboutSchema, brandNeedsSchema, brandProfileSchema } from "@/features/onboarding/brand-profile-schema"
import { fieldErrorsOf } from "@/features/onboarding/field-errors"
import { ensureHttps, wholeNumberFromText } from "@/features/onboarding/schema-fields"

/** The brand form's text values, before Zod checks them. */

export type BrandDraft = {
  brand_name: string
  logo_url: string
  description: string
  category: string
  website_or_instagram: string
  content_types: string[]
  preferred_languages: string[]
  ships_products: boolean
  brand_stage: string
  founded_year: string
  city: string
  state: string
}

function text(value: unknown) {
  return typeof value === "string" ? value : null
}

function textList(value: unknown) {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) return null
  return value
}

/** Turns an untrusted action payload back into a draft. Null when the shape is wrong. */
export function readBrandDraft(input: unknown): BrandDraft | null {
  if (!input || typeof input !== "object") return null
  const value = input as Record<string, unknown>
  const brand_name = text(value.brand_name)
  const logo_url = text(value.logo_url)
  const description = text(value.description)
  const category = text(value.category)
  const website_or_instagram = text(value.website_or_instagram)
  const content_types = textList(value.content_types)
  const preferred_languages = textList(value.preferred_languages)
  const brand_stage = text(value.brand_stage)
  const founded_year = text(value.founded_year)
  const city = text(value.city)
  const state = text(value.state)
  if (
    brand_name === null ||
    logo_url === null ||
    description === null ||
    category === null ||
    website_or_instagram === null ||
    !content_types ||
    !preferred_languages ||
    typeof value.ships_products !== "boolean" ||
    brand_stage === null ||
    founded_year === null ||
    city === null ||
    state === null
  ) {
    return null
  }
  return {
    brand_name,
    logo_url,
    description,
    category,
    website_or_instagram,
    content_types,
    preferred_languages,
    ships_products: value.ships_products,
    brand_stage,
    founded_year,
    city,
    state,
  }
}

export function emptyBrandDraft(): BrandDraft {
  return {
    brand_name: "",
    logo_url: "",
    description: "",
    category: "",
    website_or_instagram: "",
    content_types: [],
    preferred_languages: [],
    ships_products: false,
    brand_stage: "",
    founded_year: "",
    city: "",
    state: "",
  }
}

/** Shape the draft into the object the brand schema expects. */
export function draftToBrandInput(draft: BrandDraft) {
  return {
    brand_name: draft.brand_name,
    logo_url: draft.logo_url,
    description: draft.description,
    category: draft.category,
    website_or_instagram: ensureHttps(draft.website_or_instagram),
    content_types: draft.content_types,
    preferred_languages: draft.preferred_languages,
    ships_products: draft.ships_products,
    brand_stage: draft.brand_stage,
    founded_year: wholeNumberFromText(draft.founded_year),
    city: draft.city,
    state: draft.state,
  }
}

const clearMessage: Record<string, string> = {
  brand_name: "Enter a brand name of 2 to 80 characters.",
  logo_url: "Add a logo.",
  description: "Write a description, up to 120 characters.",
  category: "Choose a category.",
  website_or_instagram: "Add your website or Instagram link.",
  content_types: "Choose at least one content type.",
  preferred_languages: "Choose each language only once.",
  brand_stage: "Choose a brand stage.",
  founded_year: "Enter the year the brand was founded, from 1900 up to this year.",
  city: "Enter your city.",
  state: "Choose your state.",
}

function withClearMessages(errors: Record<string, string>) {
  for (const key of Object.keys(errors)) {
    const message = errors[key] ?? ""
    const looksTechnical = message.startsWith("Too ") || message.startsWith("Invalid ")
    const root = key.split(".")[0] ?? key
    if (looksTechnical && clearMessage[root]) errors[key] = clearMessage[root]
  }
  return errors
}

function friendlyEmpty(errors: Record<string, string>, draft: BrandDraft) {
  if (errors.logo_url && draft.logo_url.trim() === "") errors.logo_url = clearMessage.logo_url ?? errors.logo_url
  if (errors.website_or_instagram && draft.website_or_instagram.trim() === "") {
    errors.website_or_instagram = clearMessage.website_or_instagram ?? errors.website_or_instagram
  }
  if (errors.founded_year && !/^\d+$/.test(draft.founded_year.trim())) {
    errors.founded_year = clearMessage.founded_year ?? errors.founded_year
  }
  if (errors.city && draft.city.trim() === "") errors.city = clearMessage.city ?? errors.city
  return errors
}

/** Errors for one step. An empty object means the step is valid. */
export function errorsForBrandStep(step: number, draft: BrandDraft) {
  const input = draftToBrandInput(draft)
  if (step === 0) {
    const parsed = brandAboutSchema.safeParse({
      brand_name: input.brand_name,
      logo_url: input.logo_url,
      description: input.description,
      category: input.category,
      website_or_instagram: input.website_or_instagram,
    })
    const errors = parsed.success ? {} : withClearMessages(fieldErrorsOf(parsed.error))
    return friendlyEmpty(errors, draft)
  }
  const parsed = brandNeedsSchema.safeParse({
    content_types: input.content_types,
    preferred_languages: input.preferred_languages,
    ships_products: input.ships_products,
    brand_stage: input.brand_stage,
    founded_year: input.founded_year,
    city: input.city,
    state: input.state,
  })
  return parsed.success ? {} : withClearMessages(fieldErrorsOf(parsed.error))
}

export function brandInputErrors(draft: BrandDraft) {
  const parsed = brandProfileSchema.safeParse(draftToBrandInput(draft))
  if (parsed.success) return {}
  return friendlyEmpty(withClearMessages(fieldErrorsOf(parsed.error)), draft)
}

const stepForField: Record<string, number> = {
  brand_name: 0,
  logo_url: 0,
  description: 0,
  category: 0,
  website_or_instagram: 0,
  content_types: 1,
  preferred_languages: 1,
  ships_products: 1,
  brand_stage: 1,
  founded_year: 1,
  city: 1,
  state: 1,
}

/** Which step should open when the server reports a field error. */
export function stepForBrandErrors(errors: Record<string, string>) {
  const steps = Object.keys(errors).map((key) => stepForField[key.split(".")[0] ?? ""] ?? 0)
  return Math.min(...steps)
}
