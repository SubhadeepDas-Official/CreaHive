import { z } from "zod"
import {
  brandStageOptions,
  categoryOptions,
  contentTypeOptions,
  indianStateOptions,
  languageOptions,
} from "@/config/profile-options"
import {
  choiceListSchema,
  choiceSchema,
  citySchema,
  foundedYearSchema,
  httpsUrlSchema,
  publicNameSchema,
} from "@/features/onboarding/schema-fields"

/**
 * Rules for the brand onboarding form.
 * website_or_instagram is saved in brand_private, not on the public profile.
 * There is no phone, email, or budget field. Budget is asked when a campaign is created.
 */

export const brandProfileSchema = z
  .object({
    brand_name: publicNameSchema(2, 80),
    logo_url: httpsUrlSchema,
    description: z.string().trim().min(1).max(120),
    category: choiceSchema(categoryOptions),
    website_or_instagram: httpsUrlSchema,
    content_types: choiceListSchema(contentTypeOptions, 1, contentTypeOptions.length),
    preferred_languages: choiceListSchema(languageOptions, 0, languageOptions.length).optional().default([]),
    ships_products: z.boolean(),
    brand_stage: choiceSchema(brandStageOptions),
    founded_year: foundedYearSchema,
    city: citySchema,
    state: choiceSchema(indianStateOptions),
  })
  .strict()

export type BrandProfileInput = z.infer<typeof brandProfileSchema>

export const brandAboutSchema = brandProfileSchema.pick({
  brand_name: true,
  logo_url: true,
  description: true,
  category: true,
  website_or_instagram: true,
})

export const brandNeedsSchema = brandProfileSchema.pick({
  content_types: true,
  preferred_languages: true,
  ships_products: true,
  brand_stage: true,
  founded_year: true,
  city: true,
  state: true,
})
