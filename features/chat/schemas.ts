import { z } from "zod"
import { canInlineAudio } from "@/features/chat/files"
import { MESSAGE_MAX } from "@/config/dashboard-navigation"
import { CHAT_ATTACHMENTS_MAX, CHAT_INBOX_ACTIONS, CHAT_EMOJI, CHAT_FILE_MAX, CHAT_MIME } from "@/features/chat/constants"

export const threadInput = z.object({ conversationId: z.uuid() }).strict()
export const inboxActionInput = threadInput.extend({ action: z.enum(CHAT_INBOX_ACTIONS) }).strict()
export const historyInput = threadInput.extend({ before: z.number().int().positive().safe().optional(), messageId: z.uuid().optional() }).strict().refine(input => !input.before || !input.messageId)
export const draftFields = threadInput.extend({ id: z.uuid(), body: z.string().trim().max(MESSAGE_MAX) }).strict()
export const inlineDraftInput = draftFields.extend({ files: z.array(z.instanceof(File)).min(1).max(CHAT_ATTACHMENTS_MAX) }).strict().refine(value => canInlineAudio(value.files), { message: "Use direct upload for larger audio, images and documents." })
export const sendInput = draftFields.extend({ uploadIds: z.array(z.uuid()).max(CHAT_ATTACHMENTS_MAX) }).strict().refine(value => !!value.body || !!value.uploadIds.length, { message: "Write a message or attach a file." }).refine(value => new Set(value.uploadIds).size === value.uploadIds.length, { message: "Attachments must be unique." })
export const inboxSearchInput = z.object({ query: z.string().trim().min(1).max(100) }).strict()
export const searchInput = threadInput.extend({ query: z.string().trim().min(1).max(100) }).strict()
export const readInput = threadInput.extend({ seq: z.number().int().nonnegative().safe() }).strict()
export const reactionInput = z.object({ messageId: z.uuid(), emoji: z.enum(CHAT_EMOJI) }).strict()
export const preferenceInput = threadInput.extend({ starred: z.boolean(), muted: z.boolean() }).strict()
export const privateInput = z.object({ creatorId: z.uuid() }).strict()
export const fileInput = threadInput.extend({ name: z.string().trim().min(1).max(120), mime: z.enum(CHAT_MIME), bytes: z.number().int().min(1).max(CHAT_FILE_MAX) }).strict()
export const uploadInput = z.object({ uploadId: z.uuid() }).strict()
export const messageInput = z.object({ messageId: z.uuid() }).strict()

/** Render links without HTML or server-side URL fetching. */
export function safeMessageLink(value: string) {
  try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password ? url.href : null } catch { return null }
}
