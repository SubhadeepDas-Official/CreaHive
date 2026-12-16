import { canonicalFileName } from "@/features/chat/files"
import type { LiveMessage, LiveConversation } from "@/features/chat/types"

/** Acknowledgements and Realtime events may arrive in either order. */
export function mergeMessages(previous: LiveMessage[], incoming: LiveMessage[], now = Date.now()) {
  const byId = new Map(previous.map(message => [message.id, message]))
  for (const message of incoming) {
    const saved = byId.get(message.id)
    if (saved && !saved.state && message.state) continue
    const matched = new Set<string>()
    const files = message.files.map(file => {
      const cached = saved?.files.find(old => old.id === file.id) ?? saved?.files.find(old => !matched.has(old.id) && old.url?.startsWith("blob:") && old.kind === "audio" && old.bytes === file.bytes && old.mime.split(";")[0] === file.mime && canonicalFileName(old.name, file.mime) === file.name)
      if (cached) matched.add(cached.id)
      const clientKey = cached?.clientKey ?? cached?.id ?? file.id
      // Own local audio is the exact uploaded file. Preserve it and its React identity through confirmation.
      if (cached?.url?.startsWith("blob:") && file.kind === "audio") return { ...file, clientKey, url: cached.url }
      // Keep signed URLs stable while valid, so unrelated Realtime events cannot restart playback.
      return cached?.url && (cached.expiresAt ?? 0) > now + 120_000 ? { ...file, clientKey, url: cached.url, expiresAt: cached.expiresAt } : { ...file, clientKey }
    })
    byId.set(message.id, saved && !message.hydrated ? { ...message, sender: message.sender ?? saved.sender, files: saved.files, reactions: saved.reactions, hydrated: saved.hydrated } : { ...message, files })
  }
  return [...byId.values()].sort((a, b) => {
    if (a.seq && b.seq) return a.seq - b.seq
    if (a.seq || b.seq) return a.seq ? -1 : 1
    return Date.parse(a.at) - Date.parse(b.at)
  })
}
export function applyIncoming(conversations: LiveConversation[], message: LiveMessage, viewerId: string) {
  return conversations.map(conversation => {
    if (conversation.id !== message.conversationId || message.seq <= conversation.latestSeq) return conversation
    const unread = message.senderId !== viewerId && message.seq > conversation.lastReadSeq
    return { ...conversation, latestSeq: message.seq, preview: message.body || "Attachment", updatedAt: message.at, unread: conversation.unread + (unread ? 1 : 0) }
  })
}
