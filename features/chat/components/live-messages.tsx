"use client"
import { useRef, useState } from "react"
import { useChatPresence } from "@/features/chat/components/unread-provider"
import { InboxScreen } from "@/features/chat/components/inbox-screen"
import { useLiveChat } from "@/features/chat/use-live-chat"
import { fetchChatCampaign, downloadAttachment } from "@/features/chat/client"
import { formatKolkataTime } from "@/lib/format"
import { routes } from "@/config/routes"
import type { ChatBootstrap, ChatCampaign, InboxRuntime } from "@/features/chat/types"
import type { BrandInboxConversation } from "@/features/brand/types"

export function LiveMessages({ initial, now }: { initial: ChatBootstrap; now: string }) {
  const chat = useLiveChat(initial)
  const [campaignDetails, setCampaignDetails] = useState<ChatCampaign | null>(null)
  const campaignRequest = useRef(0)
  const [campaignLoading, setCampaignLoading] = useState(false)
  const presence = useChatPresence()
  const { viewer } = chat.inbox
  const conversations: BrandInboxConversation[] = chat.inbox.conversations.map(thread => {
    const online = presence[thread.id]
    return {
      pinned: thread.pinned, archived: thread.archived, blocked: thread.blocked, manualUnread: thread.manualUnread, clearedThrough: thread.clearedThrough, deleted: thread.deleted,
      id: thread.id, kind: thread.kind, title: thread.title, campaignId: thread.campaignId, campaignTitle: thread.kind === "group" ? thread.title : "Private conversation", members: thread.members,
      creatorId: thread.members.find(member => member.role === "creator")?.id, photo: thread.kind === "private" ? thread.members.find(member => member.id !== viewer.id)?.photo : undefined,
      onlineCount: online ? thread.members.filter(member => online.includes(member.id)).length : null,
      peerOnline: online ? thread.members.some(member => member.id !== viewer.id && online.includes(member.id)) : undefined, unread: thread.unread, preview: thread.preview, updatedAt: thread.updatedAt, hasAttachments: (chat.threads[thread.id] ?? []).some(message => !!message.files.length),
      messages: (chat.searches[thread.id]?.query ? chat.searches[thread.id].results : chat.threads[thread.id] ?? []).filter(message => !message.seq || message.seq > (thread.clearedThrough ?? 0)).map(message => {
        const sender = message.sender ?? thread.members.find(member => member.id === message.senderId)
        return { id: message.id, from: sender?.role ?? "creator", own: message.senderId === viewer.id, body: message.body, when: formatKolkataTime(message.at), sender, seq: message.seq, files: message.files, state: message.state, reactions: message.reactions.map(reaction => ({ emoji: reaction.emoji, count: reaction.userIds.length })) }
      }),
    }
  })
  const runtime: InboxRuntime = {
    inboxAction: chat.inboxAction,
    campaignDetails, campaignLoading,
    viewCampaign: id => { const request = ++campaignRequest.current; setCampaignDetails(null); setCampaignLoading(true); void fetchChatCampaign({ conversationId: id }).then(result => { if (request !== campaignRequest.current) return; if (result.ok) setCampaignDetails(result.data); setCampaignLoading(false) }) },
    viewerRole: viewer.role, starred: chat.inbox.conversations.filter(thread => thread.starred).map(thread => thread.id), muted: chat.inbox.conversations.filter(thread => thread.muted).map(thread => thread.id),
    inboxMatches: chat.inboxMatches, searchInbox: chat.searchInbox, search: chat.search, connected: chat.connected, error: chat.error, refresh: () => void chat.refresh(), open: chat.open, startPrivate: chat.startPrivate, preference: (id, starred, muted) => void chat.preference(id, starred, muted),
    threadProps: id => ({ live: true, loading: chat.loading.includes(id), hasEarlier: !chat.searches[id]?.query && !!chat.hasEarlier[id], onRead: seq => chat.markRead(id, seq), onSendDraft: draft => chat.send(id, draft), onRetry: chat.retry, onReaction: (messageId, emoji) => void chat.reaction(messageId, emoji), onLoadEarlier: () => { const first = chat.threads[id]?.find(message => message.seq > 0); if (first) void chat.load(id, first.seq) }, onDownload: async uploadId => { const result = await downloadAttachment({ uploadId }); return result.ok ? result.data : null } }),
  }
  return <div className="messaging-live"><InboxScreen initial={conversations} people={chat.inbox.people} viewer={viewer} now={now} runtime={runtime} homeHref={viewer.role === "brand" ? routes.brand : routes.creator} campaignHref={id => viewer.role === "brand" ? routes.brandCampaign(id) : routes.creatorWorkspace(id)} /></div>
}
