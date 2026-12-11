import { z } from "zod"
import {
  contentFormatOptions,
  indianStateOptions,
  languageOptions,
  nicheOptions,
} from "@/config/profile-options"
import { CREATOR_BIO_MAX } from "@/features/onboarding/constants"
import {
  choiceListSchema,
  choiceSchema,
  citySchema,
  httpsUrlSchema,
  instagramHandleSchema,
  portfolioLinkSchema,
  publicNameSchema,
  startingPriceRupeesSchema,
} from "@/features/onboarding/schema-fields"

/**
 * Rules for the creator onboarding form.
 * instagram_handle is saved in creator_private, not on the public profile.
 * There is no phone or email field.
 */

export const creatorProfileSchema = z
  .object({
    display_name: publicNameSchema(2, 40),
    photo_url: httpsUrlSchema,
    bio: z.string().trim().min(1).max(CREATOR_BIO_MAX),
    city: citySchema,
    state: choiceSchema(indianStateOptions),
    languages: choiceListSchema(languageOptions, 1, languageOptions.length),
    niches: choiceListSchema(nicheOptions, 1, 3),
    content_formats: choiceListSchema(contentFormatOptions, 1, contentFormatOptions.length),
    portfolio_links: z
      .array(portfolioLinkSchema)
      .min(1)
      .max(5)
      .refine((values) => new Set(values).size === values.length, {
        message: "Each sample link must be different.",
      }),
    starting_price: startingPriceRupeesSchema,
    turnaround_days: z.number().int().positive().max(365),
    instagram_handle: instagramHandleSchema,
    instagram_followers: z.number().int().nonnegative().max(1_000_000_000),
    open_to_barter: z.boolean().optional().default(false),
  })
  .strict()

export type CreatorProfileInput = z.infer<typeof creatorProfileSchema>

export const creatorAboutSchema = creatorProfileSchema.pick({
  display_name: true,
  photo_url: true,
  bio: true,
  city: true,
  state: true,
  languages: true,
})

export const creatorContentSchema = creatorProfileSchema.pick({
  niches: true,
  content_formats: true,
  portfolio_links: true,
})

export const creatorRatesSchema = creatorProfileSchema.pick({
  starting_price: true,
  turnaround_days: true,
  instagram_handle: true,
  instagram_followers: true,
  open_to_barter: true,
})
