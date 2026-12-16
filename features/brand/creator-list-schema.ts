/** List text can seed a campaign, so it uses the canonical campaign text limits. */
import { z } from "zod"
import { campaignFieldLimits } from "@/features/campaigns/campaign-schema"
import { rupeesToPaise } from "@/lib/money"

export const creatorListDraftSchema = z.object({
  name: z.string().trim().min(1, "Enter a list name.").max(campaignFieldLimits.title),
  details: z.string().trim().max(campaignFieldLimits.brief),
  budgetRupees: z.string().trim().regex(/^\d*$/, "Enter a whole-rupee budget, or leave it blank.").refine((value) => value === "" || Number.isSafeInteger(rupeesToPaise(Number(value))), "Enter a smaller budget."),
  launchMonth: z.string().regex(/^$|^\d{4}-(0[1-9]|1[0-2])$/, "Choose a valid launch month."),
})
const timestamp = z.iso.datetime().nullable()
export const creatorListStorageSchema = z.object({ version: z.literal(1), lists: z.array(z.object({
  id: z.string().min(1).max(128), name: z.string().trim().min(1).max(campaignFieldLimits.title),
  details: z.string().max(campaignFieldLimits.brief), budgetPaise: z.number().int().nonnegative().safe().nullable(),
  launchMonth: creatorListDraftSchema.shape.launchMonth, creatorIds: z.array(z.string().min(1).max(128)).transform((ids) => [...new Set(ids)]),
  createdAt: timestamp, updatedAt: timestamp, archivedAt: timestamp,
})) }).refine((value) => new Set(value.lists.map((item) => item.id)).size === value.lists.length)
