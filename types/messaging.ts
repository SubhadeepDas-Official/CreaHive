import type { MessageDraft, MessageFile } from "@/features/chat/types"
/** Shared chat presentation data; no transport or storage assumptions. */
export type ChatAttachment =
  | { kind: "document"; name: string; size: string; extension: string }
  | { kind: "voice"; duration: string }

export type ChatMessage = {
  id: string
  from: "creator" | "brand"
  body: string
  when: string
  own?: boolean
  seq?: number
  state?: "sending" | "failed"
  files?: MessageFile[]
  sender?: { name: string; photo?: string }
  attachment?: ChatAttachment
  reactions?: { emoji: string; count: number }[]
}
export type ChatThreadProps = {
  messages: ChatMessage[]
  replyNotice?: string
  canReply: boolean
  onSend: (body: string) => string | null
  viewer?: "creator" | "brand"
  variant?: "standard" | "inbox"
  onFeature?: (feature: string) => void
  query?: string
  live?: boolean
  loading?: boolean
  hasEarlier?: boolean
  onSendDraft?: (draft: MessageDraft) => Promise<string | null>
  onRetry?: (id: string) => void
  onReaction?: (id: string, emoji: string) => void
  onRead?: (seq: number) => void
  onLoadEarlier?: () => void
  onDownload?: (id: string) => Promise<string | null>
}
