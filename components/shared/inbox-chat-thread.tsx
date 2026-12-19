"use client"

import { useEffect, useRef, useState } from "react"
import { Check, File, Play, Smile } from "lucide-react"
import { ChatAvatar } from "@/components/shared/chat-avatar"
import { Dialog } from "@/components/shared/dialog"
import { MessageComposer } from "@/features/chat/components/message-composer"
import { MessageFiles, MessageText } from "@/features/chat/components/message-content"
import { CHAT_EMOJI } from "@/features/chat/constants"
import type { ChatThreadProps } from "@/types/messaging"

/** Same presentation for mock previews and the authenticated live inbox. */
export function InboxChatThread({ messages, viewer = "brand", canReply, replyNotice, onSend, onFeature, query = "", onSendDraft, onReaction, onRead, onRetry, onDownload, loading, hasEarlier, onLoadEarlier, live }: ChatThreadProps) {
  const scroll = useRef<HTMLOListElement>(null), atBottom = useRef(true)
  const [reactionId, setReactionId] = useState<string | null>(null)
  const visible = messages.filter(message => `${message.body} ${message.attachment?.kind === "document" ? message.attachment.name : ""} ${message.files?.map(file => file.name).join(" ") ?? ""}`.toLowerCase().includes(query.toLowerCase()))
  const latest = messages.reduce((seq, message) => Math.max(seq, message.seq ?? 0), 0)
  function highestVisibleSeq() {
    const element = scroll.current
    if (!element) return 0
    const box = element.getBoundingClientRect()
    let max = 0
    for (const node of element.querySelectorAll<HTMLElement>("[data-seq]")) {
      const seq = Number(node.dataset.seq)
      if (!seq) continue
      const rect = node.getBoundingClientRect()
      if (rect.bottom > box.top + 4 && rect.top < box.bottom - 4) max = Math.max(max, seq)
    }
    return max
  }
  function reportRead() {
    const element = scroll.current
    if (!element || query) return
    atBottom.current = element.scrollHeight - element.scrollTop - element.clientHeight < 40
    if (document.hidden) return
    const seq = highestVisibleSeq()
    if (seq) onRead?.(seq)
    else if (atBottom.current && latest) onRead?.(latest)
  }
  const ownPending = !!messages.at(-1)?.own && messages.at(-1)?.state === "sending"
  useEffect(() => {
    if (live && scroll.current && (atBottom.current || ownPending) && !query) {
      scroll.current.scrollTop = scroll.current.scrollHeight
      if (!document.hidden && latest) onRead?.(latest)
    }
  }, [latest, live, query, messages.length, onRead, ownPending])
  useEffect(() => {
    const visible = () => reportRead()
    document.addEventListener("visibilitychange", visible)
    window.addEventListener("focus", visible)
    return () => { document.removeEventListener("visibilitychange", visible); window.removeEventListener("focus", visible) }
  })
  return <div className="chat-thread">
    <ol ref={scroll} onScroll={reportRead} className="chat-messages" aria-label="Messages in conversation" aria-busy={loading}>
      {hasEarlier && <li><button type="button" className="block w-full text-center text-xs underline" disabled={loading} onClick={() => { atBottom.current = false; onLoadEarlier?.() }}>Load earlier messages</button></li>}
      {loading && !messages.length && <li className="chat-empty" role="status">Loading conversation…</li>}
      {!loading && !visible.length && <li className="chat-empty">{query ? "No messages match your search." : "Start the conversation with your first message."}</li>}
      {visible.map(message => {
        const own = message.own ?? message.from === viewer
        return <li key={message.id} data-seq={message.seq || undefined} className={`chat-message ${own ? "chat-message-own" : ""}`}>
          {!own && <ChatAvatar name={message.sender?.name ?? "Creator"} photo={message.sender?.photo} small />}
          <div className="chat-message-content">
            {!own && <p className="chat-sender">{message.sender?.name ?? "Creator"}</p>}
            {message.body && <p className={`chat-bubble ${own ? "chat-bubble-own" : ""}`}><MessageText body={message.body} /></p>}
            {message.files && <MessageFiles files={message.files} onDownload={onDownload} />}
            {message.attachment?.kind === "document" && <button type="button" className="chat-file" onClick={() => onFeature?.("File preview")}><File size={28} /><span><strong>{message.attachment.name}</strong><small>{message.attachment.size} · {message.attachment.extension}</small></span></button>}
            {message.attachment?.kind === "voice" && <button type="button" className="chat-voice" aria-label="Play voice message preview" onClick={() => onFeature?.("Voice playback")}><Play size={20} fill="currentColor" /><span className="text-xs opacity-60">Voice message</span><small>{message.attachment.duration}</small></button>}
            <div className="chat-reactions">{message.reactions?.map(reaction => <button type="button" key={reaction.emoji} onClick={() => onReaction ? onReaction(message.id, reaction.emoji) : onFeature?.("Reactions")} aria-label={`${reaction.emoji} ${reaction.count} reactions`}>{reaction.emoji} <small>{reaction.count}</small></button>)}{live && !message.state && <button type="button" aria-label="React to message" onClick={() => setReactionId(message.id)}><Smile size={14} /></button>}</div>
            <p className="chat-time">{own && !message.state && <Check size={14} />} {message.when}{message.state === "sending" && " · Sending…"}{message.state === "failed" && <button type="button" className="underline opacity-70" onClick={() => onRetry?.(message.id)}>Failed · Retry</button>}</p>
          </div>
        </li>
      })}
    </ol>
    <div className="chat-compose-wrap">{canReply ? <MessageComposer onSend={onSendDraft ?? (async draft => draft.files.length ? "Attachments can only be sent from the live inbox." : onSend(draft.body))} /> : <p className="chat-empty">{replyNotice ?? "This conversation is closed."}</p>}<p className="chat-policy">Keep communication and payments on Creahive. Never share personal contact details.</p></div>
    <Dialog open={!!reactionId} title="React to message" onClose={() => setReactionId(null)}><div className="grid grid-cols-6 gap-2">{CHAT_EMOJI.map(emoji => <button type="button" key={emoji} className="rounded-xl p-3 text-2xl hover:bg-white/10" aria-label={`React ${emoji}`} onClick={() => { if (reactionId) onReaction?.(reactionId, emoji); setReactionId(null) }}>{emoji}</button>)}</div></Dialog>
  </div>
}
