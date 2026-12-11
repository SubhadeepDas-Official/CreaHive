/** Form checks for creator screens. Nothing here is saved. */

import { z } from "zod"
import { campaignNoteSchema } from "@/features/campaigns/campaign-schema"
import { MESSAGE_MAX, MAX_UPLOAD_BYTES } from "@/features/creator/constants"

const passwordMin = 8
const passwordMax = 72

export { campaignNoteSchema }

export const messageSchema = z.object({ body: z.string().trim().min(1, "Write a message.").max(MESSAGE_MAX) }).strict()

export const uploadSchema = z
  .object({
    type: z.enum(["video/mp4", "video/quicktime", "video/webm"], { error: "Use an mp4, mov, or webm video." }),
    size: z.number().max(MAX_UPLOAD_BYTES, "That video is over 100 MB."),
  })
  .strict()

export const payoutSchema = z
  .discriminatedUnion("method", [
    z
      .object({
        method: z.literal("upi"),
        upi_id: z
          .string()
          .trim()
          .regex(/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/, "Enter a UPI id like name@bank."),
      })
      .strict(),
    z
      .object({
        method: z.literal("bank"),
        account_number: z.string().trim().regex(/^\d{9,18}$/, "Enter the account number."),
        ifsc: z
          .string()
          .trim()
          .regex(/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/, "Enter an 11-character IFSC."),
      })
      .strict(),
  ])

export const passwordChangeSchema = z
  .object({
    current: z.string().min(passwordMin).max(passwordMax),
    next: z.string().min(passwordMin, "Use at least 8 characters.").max(passwordMax),
    confirm: z.string(),
  })
  .strict()
  .refine((value) => value.next === value.confirm, { path: ["confirm"], message: "Those passwords do not match." })

export const notificationPrefsSchema = z
  .object({
    campaign_updates: z.boolean(),
    messages: z.boolean(),
    payouts: z.boolean(),
  })
  .strict()

export const deleteAccountSchema = z.object({ confirm: z.literal("DELETE", { error: "Type DELETE to confirm." }) }).strict()
