import { Paperclip, Star, Pin } from "lucide-react"
import { ChatAvatar } from "@/components/shared/chat-avatar"
import { formatConversationAge } from "@/lib/format"
import type { BrandInboxConversation } from "@/features/brand/types"

export function InboxConversationRow({ item, selected, starred, unread, now, onSelect, onStar, menu }: { item: BrandInboxConversation; selected: boolean; starred: boolean; unread: boolean; now: string; onSelect: () => void; onStar: () => void; menu?: React.ReactNode }) {
  return <li className={`inbox-row ${selected ? "inbox-row-selected" : ""}`}>
    <button type="button" className="inbox-row-main" onClick={onSelect} aria-current={selected ? "true" : undefined}>
      <ChatAvatar name={item.title} photo={item.photo} group={item.kind === "group"} />
      <span className="min-w-0 flex-1"><strong className="block truncate">{item.title}</strong><span className="block truncate chat-muted">{item.preview}</span></span>
    </button>
    <div className="inbox-row-meta"><div className="flex items-center justify-end gap-2">{unread && <span className="chat-unread" aria-label={`${item.unread} unread messages`} />}{item.pinned && <Pin size={13} aria-label="Pinned" />}{item.hasAttachments && <Paperclip size={14} aria-label="Has attachments" />}<button type="button" className="chat-star" onClick={onStar} aria-label={`Star ${item.title}`} aria-pressed={starred}><Star size={15} fill={starred ? "currentColor" : "none"} /></button>{menu}</div><span>{formatConversationAge(item.updatedAt, now)}</span></div>
  </li>
}
