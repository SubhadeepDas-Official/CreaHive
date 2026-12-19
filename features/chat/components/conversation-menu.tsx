"use client"
import { ChevronDown, MoreVertical } from "lucide-react"
import { DisclosurePopover } from "@/components/shared/disclosure-popover"
import type { BrandInboxConversation } from "@/features/brand/types"
import type { ChatInboxAction } from "@/features/chat/types"

/** The row chevron and header dots expose the same personal inbox actions. */
export function ConversationMenu({ item, muted, header = false, onAction, onMute, onInfo, onClose }: { item: BrandInboxConversation; muted: boolean; header?: boolean; onAction: (action: ChatInboxAction) => void; onMute: () => void; onInfo: () => void; onClose?: () => void }) {
  const actions: { label: string; action: ChatInboxAction }[] = [
    { label: "Mark as unread", action: "mark_unread" },
    { label: item.archived ? "Unarchive" : "Archive", action: item.archived ? "unarchive" : "archive" },
    { label: item.pinned ? "Unpin" : "Pin", action: item.pinned ? "unpin" : "pin" },
    ...(item.kind === "private" ? [{ label: item.blocked ? "Unblock contact" : "Block contact", action: item.blocked ? "unblock" as const : "block" as const }] : []),
  ]
  return <DisclosurePopover label={header ? "Conversation options" : `Chat options for ${item.title}`} appearance="menu" width={250} triggerClassName="chat-icon chat-menu-trigger" trigger={header ? <MoreVertical size={20} /> : <ChevronDown size={19} />}>
    {close => <div className="chat-menu-items">
      {onClose && <button type="button" role="menuitem" onClick={() => { close(); onClose() }}>Close chat</button>}
      {actions.map(({ label, action }) => <button type="button" role="menuitem" key={action} onClick={() => { close(); onAction(action) }}>{label}</button>)}
      <button type="button" role="menuitem" onClick={() => { close(); onMute() }}>{muted ? "Unmute" : "Mute"}</button>
      <hr className="my-1 border-current/15" />
      <button type="button" role="menuitem" onClick={() => { close(); onInfo() }}>{item.kind === "group" ? "Group info" : "Contact info"}</button>
      <button type="button" role="menuitem" className="chat-menu-danger" onClick={() => { close(); onAction("clear") }}>Clear chat</button>
      <button type="button" role="menuitem" className="chat-menu-danger" onClick={() => { close(); onAction("delete") }}>Delete chat</button>
    </div>}
  </DisclosurePopover>
}
