import {
  creatorAboutSchema,
  creatorContentSchema,
  creatorProfileSchema,
  creatorRatesSchema,
} from "@/features/onboarding/creator-profile-schema"
import { ensureHttps, portfolioLinkSchema, wholeNumberFromText } from "@/features/onboarding/schema-fields"
import { onboardingCopy } from "@/features/onboarding/constants"
import { fieldErrorsOf } from "@/features/onboarding/field-errors"

/** The creator form's text values, before Zod turns numbers into numbers. */

export type CreatorDraft = {
  display_name: string
  photo_url: string
  bio: string
  city: string
  state: string
  languages: string[]
  niches: string[]
  content_formats: string[]
  portfolio_links: string[]
  starting_price: string
  turnaround_days: string
  instagram_handle: string
  instagram_followers: string
  open_to_barter: boolean
}

function text(value: unknown) {
  return typeof value === "string" ? value : null
}

function textList(value: unknown) {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) return null
  return value
}

/** Turns an untrusted action payload back into a draft. Null when the shape is wrong. */
export function readCreatorDraft(input: unknown): CreatorDraft | null {
  if (!input || typeof input !== "object") return null
  const value = input as Record<string, unknown>
  const display_name = text(value.display_name)
  const photo_url = text(value.photo_url)
  const bio = text(value.bio)
  const city = text(value.city)
  const state = text(value.state)
  const languages = textList(value.languages)
  const niches = textList(value.niches)
  const content_formats = textList(value.content_formats)
  const portfolio_links = textList(value.portfolio_links)
  const starting_price = text(value.starting_price)
  const turnaround_days = text(value.turnaround_days)
  const instagram_handle = text(value.instagram_handle)
  const instagram_followers = text(value.instagram_followers)
  if (
    display_name === null ||
    photo_url === null ||
    bio === null ||
    city === null ||
    state === null ||
    !languages ||
    !niches ||
    !content_formats ||
    !portfolio_links ||
    starting_price === null ||
    turnaround_days === null ||
    instagram_handle === null ||
    instagram_followers === null ||
    typeof value.open_to_barter !== "boolean"
  ) {
    return null
  }
  return {
    display_name,
    photo_url,
    bio,
    city,
    state,
    languages,
    niches,
    content_formats,
    portfolio_links,
    starting_price,
    turnaround_days,
    instagram_handle,
    instagram_followers,
    open_to_barter: value.open_to_barter,
  }
}

export function emptyCreatorDraft(): CreatorDraft {
  return {
    display_name: "",
    photo_url: "",
    bio: "",
    city: "",
    state: "",
    languages: [],
    niches: [],
    content_formats: [],
    portfolio_links: ["", "", "", "", ""],
    starting_price: "",
    turnaround_days: "",
    instagram_handle: "",
    instagram_followers: "",
    open_to_barter: false,
  }
}

/** Shape the draft into the object the creator schema expects. */
export function draftToCreatorInput(draft: CreatorDraft) {
  return {
    display_name: draft.display_name,
    photo_url: draft.photo_url,
    bio: draft.bio,
    city: draft.city,
    state: draft.state,
    languages: draft.languages,
    niches: draft.niches,
    content_formats: draft.content_formats,
    portfolio_links: draft.portfolio_links.map(ensureHttps).filter((link) => link !== ""),
    starting_price: wholeNumberFromText(draft.starting_price),
    turnaround_days: wholeNumberFromText(draft.turnaround_days),
    instagram_handle: draft.instagram_handle,
    instagram_followers: wholeNumberFromText(draft.instagram_followers),
    open_to_barter: draft.open_to_barter,
  }
}

const clearMessage: Record<string, string> = {
  display_name: "Enter a display name of 2 to 40 characters.",
  photo_url: "Add a profile photo.",
  bio: "Write a short bio, up to 150 characters.",
  city: "Enter your city.",
  state: "Choose your state.",
  languages: "Choose at least one language.",
  niches: "Choose 1 to 3 niches.",
  content_formats: "Choose at least one content format.",
  portfolio_links: "Add a link.",
  starting_price: "Enter a starting price in whole rupees.",
  turnaround_days: "Enter turnaround time in days, from 1 to 365.",
  instagram_handle: "Enter your Instagram username.",
  instagram_followers: "Enter your follower count as a whole number.",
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

function withFriendlyNumbers(errors: Record<string, string>, draft: CreatorDraft) {
  if (errors.starting_price && !/^\d+$/.test(draft.starting_price.trim())) {
    errors.starting_price = onboardingCopy.priceInvalid
  }
  if (errors.turnaround_days && !/^\d+$/.test(draft.turnaround_days.trim())) {
    errors.turnaround_days = onboardingCopy.daysInvalid
  }
  if (errors.instagram_followers && !/^\d+$/.test(draft.instagram_followers.trim())) {
    errors.instagram_followers = onboardingCopy.followersInvalid
  }
  return errors
}

function portfolioLinkErrors(links: string[]) {
  const errors: Record<string, string> = {}
  const filled = links.map(ensureHttps).filter((link) => link !== "")
  if (filled.length < 1) errors.portfolio_links = "Add a link."
  if (new Set(filled).size !== filled.length) errors.portfolio_links = "Each link must be different."
  links.forEach((raw, index) => {
    const link = ensureHttps(raw)
    if (link === "") return
    const parsed = portfolioLinkSchema.safeParse(link)
    if (!parsed.success) {
      errors[`portfolio_links.${index}`] = parsed.error.issues[0]?.message ?? onboardingCopy.linkMissing
    }
  })
  return errors
}

/** Errors for one step. An empty object means the step is valid. */
export function errorsForStep(step: number, draft: CreatorDraft) {
  const input = draftToCreatorInput(draft)
  if (step === 0) {
    const parsed = creatorAboutSchema.safeParse({
      display_name: input.display_name,
      photo_url: input.photo_url,
      bio: input.bio,
      city: input.city,
      state: input.state,
      languages: input.languages,
    })
    const errors = parsed.success ? {} : withClearMessages(fieldErrorsOf(parsed.error))
    if (errors.photo_url && draft.photo_url.trim() === "") errors.photo_url = clearMessage.photo_url ?? errors.photo_url
    return errors
  }
  if (step === 1) {
    const parsed = creatorContentSchema.pick({ niches: true, content_formats: true }).safeParse({
      niches: input.niches,
      content_formats: input.content_formats,
    })
    const errors = parsed.success ? {} : withClearMessages(fieldErrorsOf(parsed.error))
    return { ...errors, ...portfolioLinkErrors(draft.portfolio_links) }
  }
  const parsed = creatorRatesSchema.safeParse({
    starting_price: input.starting_price,
    turnaround_days: input.turnaround_days,
    instagram_handle: input.instagram_handle,
    instagram_followers: input.instagram_followers,
    open_to_barter: input.open_to_barter,
  })
  return parsed.success ? {} : withFriendlyNumbers(withClearMessages(fieldErrorsOf(parsed.error)), draft)
}

export function creatorInputErrors(draft: CreatorDraft) {
  const parsed = creatorProfileSchema.safeParse(draftToCreatorInput(draft))
  if (parsed.success) return {}
  const errors = withFriendlyNumbers(withClearMessages(fieldErrorsOf(parsed.error)), draft)
  for (const key of Object.keys(errors)) {
    if (key === "portfolio_links" || key.startsWith("portfolio_links.")) delete errors[key]
  }
  Object.assign(errors, portfolioLinkErrors(draft.portfolio_links))
  if (errors.photo_url && draft.photo_url.trim() === "") errors.photo_url = clearMessage.photo_url ?? errors.photo_url
  return errors
}

const stepForField: Record<string, number> = {
  display_name: 0,
  photo_url: 0,
  bio: 0,
  city: 0,
  state: 0,
  languages: 0,
  niches: 1,
  content_formats: 1,
  portfolio_links: 1,
  starting_price: 2,
  turnaround_days: 2,
  instagram_handle: 2,
  instagram_followers: 2,
  open_to_barter: 2,
}

/** Which step should open when the server reports a field error. */
export function stepForErrors(errors: Record<string, string>) {
  const steps = Object.keys(errors).map((key) => stepForField[key.split(".")[0] ?? ""] ?? 0)
  return Math.min(...steps)
}
