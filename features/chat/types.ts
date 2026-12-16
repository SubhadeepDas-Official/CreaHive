import type { CHAT_INBOX_ACTIONS } from "@/features/chat/constants"
export type ChatInboxAction = typeof CHAT_INBOX_ACTIONS[number]
export type InboxPreferences = { pinned?: boolean; archived?: boolean; blocked?: boolean; manualUnread?: boolean; clearedThrough?: number; deleted?: boolean }
export type ChatPerson = { id: string; name: string; photo?: string; city?: string; role: "brand" | "creator" }
export type MessageFile = { id: string; clientKey?: string; name: string; mime: string; kind: "document" | "image" | "audio"; bytes: number; expiresAt?: number; url?: string }
export type LiveMessage = { id: string; conversationId: string; senderId: string; sender?: ChatPerson; body: string; seq: number; at: string; files: MessageFile[]; reactions: { emoji: string; userIds: string[] }[]; hydrated?: boolean; state?: "sending" | "failed" }
export type LiveConversation = InboxPreferences & { id: string; kind: "group" | "private"; title: string; campaignId: string | null; members: ChatPerson[]; unread: number; updatedAt: string; preview: string; starred: boolean; muted: boolean; lastReadSeq: number; latestSeq: number }
export type ChatBootstrap = { controlsReady?: boolean; viewer: ChatPerson; conversations: LiveConversation[]; people: ChatPerson[] }
export type ChatResult<T> = { ok: true; data: T } | { ok: false; error: string }
export type SendMessageInput = { id: string; conversationId: string; body: string; uploadIds: string[] }
export type MessageDraft = { body: string; files: File[] }
export type PendingMessage = { input: SendMessageInput; files: MessageFile[] }

export type InboxRuntime = {
  inboxAction?: (id: string, action: ChatInboxAction) => Promise<string | null>
  campaignDetails?: ChatCampaign | null
  campaignLoading?: boolean
  viewCampaign?: (id: string) => void
  viewerRole: "brand" | "creator"
  starred: string[]
  muted: string[]
  connected: boolean
  error: string
  threadProps: (id: string) => Partial<import("@/types/messaging").ChatThreadProps>
  inboxMatches?: { query: string; previews: Record<string, string> }
  searchInbox?: (query: string) => void
  search?: (id: string, query: string) => void
  open: (id: string) => void
  startPrivate: (creatorId: string) => Promise<string | null>
  preference: (id: string, starred: boolean, muted: boolean) => void
  refresh: () => void
}

export type ChatCampaign = { title: string; brief: string; deliverables: string; status: import("@/features/campaigns/campaign-status").CampaignStatus; pay_per_creator_paise: number; apply_deadline: string }
