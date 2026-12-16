/** Shared UI-only validation. These forms never call an action or persist data. */
import { z } from "zod"
import { MESSAGE_MAX } from "@/config/dashboard-navigation"

const passwordMin = 8
const passwordMax = 72

export const messageSchema = z.object({ body: z.string().trim().min(1, "Write a message.").max(MESSAGE_MAX) }).strict()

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
