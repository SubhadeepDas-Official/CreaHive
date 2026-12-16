/** Form checks for creator screens. Nothing here is saved. */

import { z } from "zod"
import { campaignNoteSchema } from "@/features/campaigns/campaign-schema"
import { MAX_UPLOAD_BYTES } from "@/features/creator/constants"


export { campaignNoteSchema }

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
