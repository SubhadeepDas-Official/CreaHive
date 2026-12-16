import "server-only"
import { ChatUserError } from "@/features/chat/errors"
import type { z } from "zod"
import { requireChatRequestBudget, requireChatUser, type ChatContext } from "@/server/chat-auth"
import type { ChatResult } from "@/features/chat/types"

/** Shared authenticated boundary; database RPCs apply durable per-user rate limits. */
export function createChatAction<S extends z.ZodType, T>(schema: S, operation: (context: ChatContext, input: z.output<S>) => Promise<T>, options?: { rateLimit: "operation" }) {
  return async (input: unknown): Promise<ChatResult<T>> => {
    const parsed = schema.safeParse(input)
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check your message and try again." }
    try {
      const context = await requireChatUser()
      if (options?.rateLimit !== "operation") await requireChatRequestBudget(context)
      return { ok: true, data: await operation(context, parsed.data) }
    }
    catch (error) { return { ok: false, error: error instanceof ChatUserError ? error.message : "We couldn’t complete that request. Check your connection and try again. If it persists, check the messaging setup." } }
  }
}
