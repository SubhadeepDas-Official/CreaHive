/** Brand UI validation extends existing campaign rules without saving anything. */
import { z } from "zod"
import { createCampaignSchema } from "@/features/campaigns/campaign-schema"

export const campaignBasicsSchema = createCampaignSchema
  .pick({
    title: true,
    brief: true,
    deliverables: true,
    dos_and_donts: true,
    usage_rights: true,
    product_provided: true,
  })
  .strip()
export const campaignAudienceSchema = createCampaignSchema
  .pick({
    spots_total: true,
    pay_per_creator_rupees: true,
    min_followers: true,
    required_niches: true,
    required_languages: true,
  })
  .strip()
export const campaignTimelineSchema = createCampaignSchema
  .pick({
    apply_deadline: true,
    content_due_days: true,
    revision_rounds: true,
    review_window_days: true,
  })
  .strip()
  .refine((value) => Date.parse(value.apply_deadline) > Date.now(), {
    path: ["apply_deadline"],
    message: "Choose a future date and time in IST.",
  })
export const campaignFormSchema = createCampaignSchema.refine(
  (value) => Date.parse(value.apply_deadline) > Date.now(),
  { path: ["apply_deadline"], message: "Choose a future date and time in IST." }
)

export const billingSchema = z
  .object({
    company: z.string().trim().min(2, "Enter your company name.").max(80),
    gst: z
      .string()
      .trim()
      .toUpperCase()
      .regex(
        /^$|^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
        "Enter a 15-character GST number, or leave it blank."
      ),
    address: z.string().trim().min(8, "Enter a billing address.").max(500),
  })
  .strict()
