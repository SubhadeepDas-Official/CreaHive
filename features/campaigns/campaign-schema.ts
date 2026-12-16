/**
 * Rules for creating a campaign.
 * Status, funded_at, and agreed pay are not here. The database sets those.
 */

import { z } from "zod"
import { languageOptions, nicheOptions, usageRightsOptions } from "@/config/profile-options"
import {
  DEFAULT_REVIEW_WINDOW_DAYS,
  MAX_CAMPAIGN_NOTE_LENGTH,
  MAX_REVISION_ROUNDS,
  MIN_PAY_PER_CREATOR_PAISE,
  PLATFORM_COMMISSION_PERCENT,
} from "@/config/platform-settings"
import { rupeesToPaise } from "@/lib/money"
import { choiceListSchema, choiceSchema } from "@/lib/option-schema"

const minPayRupees = MIN_PAY_PER_CREATOR_PAISE / 100
const maxReviewWindowDays = 30
const maxContentDueDays = 365
const maxTitleLength = 80
const maxBriefLength = 2000
const maxDeliverablesLength = 500
const maxDosLength = 1000
const maxSpots = 100

/** UI counters read the same limits as validation rather than copying them. */
export const campaignFieldLimits = {
  title: maxTitleLength, brief: maxBriefLength, deliverables: maxDeliverablesLength,
  dos_and_donts: maxDosLength, spots: maxSpots,
}

/** Kept so the commission setting is not forgotten when payouts are built. */
export const campaignCommissionPercent = PLATFORM_COMMISSION_PERCENT

/** Turns the rupee amount from the form into pay_per_creator_paise. */
export function campaignPayPaise(rupees: number) {
  return rupeesToPaise(rupees)
}

/** What a brand sends when creating a draft. Pay is whole rupees. */
export const createCampaignSchema = z
  .object({
    title: z.string().trim().min(1).max(maxTitleLength),
    brief: z.string().trim().min(1).max(maxBriefLength),
    deliverables: z.string().trim().min(1).max(maxDeliverablesLength),
    dos_and_donts: z.string().trim().max(maxDosLength).optional(),
    usage_rights: choiceSchema(usageRightsOptions),
    product_provided: z.boolean(),
    pay_per_creator_rupees: z.number().int().min(minPayRupees),
    spots_total: z.number().int().min(1).max(maxSpots),
    min_followers: z.number().int().min(0),
    required_niches: choiceListSchema(nicheOptions, 1, nicheOptions.length),
    required_languages: choiceListSchema(languageOptions, 1, languageOptions.length),
    apply_deadline: z.iso.datetime(),
    content_due_days: z.number().int().min(1).max(maxContentDueDays),
    revision_rounds: z.number().int().min(0).max(MAX_REVISION_ROUNDS),
    review_window_days: z.number().int().min(1).max(maxReviewWindowDays).default(DEFAULT_REVIEW_WINDOW_DAYS),
  })
  .strict()

export type CreateCampaignInput = z.infer<typeof createCampaignSchema>

/** Optional application note. There is no rate field. */
export const campaignNoteSchema = z.string().trim().max(MAX_CAMPAIGN_NOTE_LENGTH)
