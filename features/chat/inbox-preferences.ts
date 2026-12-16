import type { ChatInboxAction, InboxPreferences } from "@/features/chat/types"
import type { BrandInboxConversation } from "@/features/brand/types"

/** Mock preview semantics mirror the personal inbox RPC; the live UI always waits for the server. */
export function inboxPreferencePatch(item: BrandInboxConversation, action: ChatInboxAction): InboxPreferences {
  if (action === "pin" || action === "unpin") return { pinned: action === "pin" }
  if (action === "archive" || action === "unarchive") return { archived: action === "archive" }
  if (action === "block" || action === "unblock") return { blocked: action === "block" }
  if (action === "mark_unread" || action === "mark_read") return { manualUnread: action === "mark_unread" }
  return { clearedThrough: Math.max(item.clearedThrough ?? 0, ...item.messages.map((message, index) => message.seq ?? index + 1)), deleted: action === "delete", manualUnread: false, ...(action === "delete" ? { pinned: false, archived: false } : {}) }
}
export function presentInboxConversation(item: BrandInboxConversation, preference: InboxPreferences): BrandInboxConversation {
  const messages = item.messages.filter((message, index) => (message.seq ?? index + 1) > (preference.clearedThrough ?? 0))
  return { ...item, ...preference, ...(preference.clearedThrough ? { preview: messages.at(-1)?.body || "No messages yet", hasAttachments: messages.some(message => !!message.attachment || !!message.files?.length) } : {}), unread: preference.manualUnread ? Math.max(1, item.unread) : preference.clearedThrough ? 0 : item.unread, messages }
}
