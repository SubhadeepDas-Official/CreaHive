"use client"
import { useCallback, useEffect, useRef, useState } from "react"
import { z } from "zod"
import { createBrowserSupabase } from "@/lib/supabase/browser"
import { beginAttachment, updateInbox, fetchChatHistory, finishAttachment, findChatConversations, markConversationRead, reactToMessage, refreshChatInbox, saveChatPreferences, searchMessages, sendDraft, sendMessage, startPrivateChat } from "@/features/chat/client"
import { CHAT_BUCKET, CHAT_PAGE_SIZE } from "@/features/chat/constants"
import { newChatId } from "@/features/chat/client-id"
import { prepareChatImage } from "@/features/chat/prepare-image"
import { attachmentKind, canInlineAudio } from "@/features/chat/files"
import { messagePolicyError } from "@/features/chat/contact-filter"
import { CoalescedRequests } from "@/features/chat/coalesced-requests"
import { applyIncoming, mergeMessages } from "@/features/chat/message-state"
import { adjustMessageUnread } from "@/features/chat/components/unread-provider"
import type { ChatBootstrap, ChatInboxAction, LiveMessage, MessageDraft, SendMessageInput } from "@/features/chat/types"

const eventMessage = z.object({ id: z.uuid(), conversation_id: z.uuid(), sender_id: z.uuid(), body: z.string(), seq: z.number(), created_at: z.string() })
type Pending = { input: SendMessageInput; draft: MessageDraft; uploadIds: (string | undefined)[] }

export function useLiveChat(initial: ChatBootstrap) {
  const [inbox, setInbox] = useState(initial), [threads, setThreads] = useState<Record<string, LiveMessage[]>>({})
  const inboxRef = useRef(initial)
  const threadsRef = useRef(threads)
  inboxRef.current = inbox
  threadsRef.current = threads
  const [loading, setLoading] = useState<string[]>([]), [hasEarlier, setHasEarlier] = useState<Record<string, boolean>>({})
  const [searches, setSearches] = useState<Record<string, { query: string; results: LiveMessage[] }>>({})
  const [inboxMatches, setInboxMatches] = useState<{ query: string; previews: Record<string, string> }>({ query: "", previews: {} })
  const inboxSearchVersion = useRef(0)
  const searchVersion = useRef(0)
  const [error, setError] = useState(""), [connected, setConnected] = useState(false)
  const active = useRef<string | null>(null), read = useRef(new Map<string, number>()), pending = useRef(new Map<string, Pending>())
  const urls = useRef(new Set<string>()), inFlight = useRef(new Set<string>()), inboxLoading = useRef(false), refreshAgain = useRef(false)
  const loads = useRef(new CoalescedRequests())
  const mounted = useRef(true)
  const merge = useCallback((id: string, messages: LiveMessage[]) => setThreads(previous => ({ ...previous, [id]: mergeMessages(previous[id] ?? [], messages) })), [])
  const refresh = useCallback(async () => {
    if (inboxLoading.current) { refreshAgain.current = true; return }
    inboxLoading.current = true
    try {
      do {
        refreshAgain.current = false
        const result = await refreshChatInbox({})
        if (!mounted.current) return
        if (result.ok) { setInbox(result.data); setError(""); setThreads(previous => Object.fromEntries(Object.entries(previous).filter(([id]) => result.data.conversations.some(thread => thread.id === id)))) }
        else setError(result.error)
      } while (refreshAgain.current)
    } finally { inboxLoading.current = false }
  }, [])
  const load = useCallback((id: string, before?: number) => loads.current.run(`${id}:${before ?? "latest"}`, async () => {
    setLoading(previous => previous.includes(id) ? previous : [...previous, id])
    try {
      const result = await fetchChatHistory({ conversationId: id, ...(before ? { before } : {}) })
      if (!mounted.current) return
      if (result.ok) { merge(id, result.data); setHasEarlier(previous => ({ ...previous, [id]: result.data.length === CHAT_PAGE_SIZE })); setError("") }
      else setError(result.error)
    } finally { if (mounted.current) setLoading(previous => previous.filter(value => value !== id)) }
  }, !before), [merge])
  useEffect(() => {
    mounted.current = true
    const objectUrls = urls.current
    const db = createBrowserSupabase()
    if (!db) return
    let subscribed = false
    const receive = (payload: { new: unknown }) => {
      const parsed = eventMessage.safeParse(payload.new)
      if (!parsed.success) return
      const row = parsed.data
      const message: LiveMessage = { id: row.id, conversationId: row.conversation_id, senderId: row.sender_id, body: row.body, seq: row.seq, at: row.created_at, files: [], reactions: [] }
      // Display text immediately; the member-authorized fetch adds attachments/reactions.
      merge(row.conversation_id, [message])
      setInbox(previous => ({ ...previous, conversations: applyIncoming(previous.conversations, message, initial.viewer.id) }))
      if (active.current === row.conversation_id) {
        void fetchChatHistory({ conversationId: row.conversation_id, messageId: row.id }).then(result => {
          if (!mounted.current) return
          if (result.ok) merge(row.conversation_id, result.data)
          else if (active.current === row.conversation_id) void load(row.conversation_id)
        })
      }
      void refresh()
    }
    const reconcile = () => { if (!document.hidden) { void refresh(); if (active.current) void load(active.current) } }
    const channel = db.channel(`chat:${initial.viewer.id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, receive)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_members" }, reconcile)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "chat_members" }, () => void refresh())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_conversations" }, reconcile)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "chat_conversations" }, () => void refresh())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_preferences", filter: `user_id=eq.${initial.viewer.id}` }, reconcile)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "chat_preferences", filter: `user_id=eq.${initial.viewer.id}` }, reconcile)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_reactions" }, reconcile)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "chat_reactions" }, reconcile)
      .subscribe(status => { subscribed = status === "SUBSCRIBED"; setConnected(subscribed); if (subscribed) reconcile() })
    window.addEventListener("online", reconcile); window.addEventListener("focus", reconcile); document.addEventListener("visibilitychange", reconcile)
    // Recovery path also detects revoked membership; normal delivery uses push, not this timer.
    const recovery = window.setInterval(() => { if (!document.hidden) { void refresh(); if (!subscribed && active.current) void load(active.current) } }, 30_000)
    return () => { mounted.current = false; void db.removeChannel(channel); window.clearInterval(recovery); window.removeEventListener("online", reconcile); window.removeEventListener("focus", reconcile); document.removeEventListener("visibilitychange", reconcile); objectUrls.forEach(url => URL.revokeObjectURL(url)); objectUrls.clear()
      // Retained routes must not reuse revoked local previews after becoming visible again.
      setThreads(previous => Object.fromEntries(Object.entries(previous).map(([id, messages]) => [id, messages.map(message => ({ ...message, files: message.files.map(file => file.url?.startsWith("blob:") ? { ...file, url: undefined } : file) }))]))) }
  }, [initial.viewer.id, load, merge, refresh])
  const open = useCallback((id: string) => { active.current = id; void load(id) }, [load])
  const markRead = useCallback((id: string, seq: number) => {
    if (document.hidden) return
    const thread = inboxRef.current.conversations.find(item => item.id === id)
    const cursor = Math.max(read.current.get(id) ?? 0, thread?.lastReadSeq ?? 0)
    if (seq <= cursor) return
    read.current.set(id, seq)
    const seen = (threadsRef.current[id] ?? []).filter(message => message.senderId !== initial.viewer.id && message.seq > cursor && message.seq <= seq).length
    const nextUnread = !thread || seq >= thread.latestSeq ? 0 : Math.max(0, thread.unread - seen)
    const drop = (thread?.unread ?? 0) - nextUnread
    if (drop > 0) adjustMessageUnread(-drop)
    setInbox(previous => ({ ...previous, conversations: previous.conversations.map(item => item.id === id ? { ...item, lastReadSeq: Math.max(item.lastReadSeq, seq), unread: nextUnread } : item) }))
    void markConversationRead({ conversationId: id, seq }).then(result => {
      if (!result.ok) { read.current.delete(id); setError(result.error); void refresh() }
      // The membership Realtime event reconciles the stored cursor; no extra inbox roundtrip.
    })
  }, [initial.viewer.id, refresh])
  async function deliver(id: string) {
    const job = pending.current.get(id)
    if (!job || inFlight.current.has(id)) return
    inFlight.current.add(id)
    setThreads(previous => ({ ...previous, [job.input.conversationId]: (previous[job.input.conversationId] ?? []).map(message => message.id === id ? { ...message, state: "sending" } : message) }))
    try {
      const db = createBrowserSupabase()
      if (!db) throw new Error("Messaging is unavailable.")
      const inline = canInlineAudio(job.draft.files)
      for (const [index, original] of (inline ? [] : job.draft.files).entries()) {
        if (job.uploadIds[index]) continue
        const file = await prepareChatImage(original)
        const mime = file.type.split(";")[0]
        const started = await beginAttachment({ conversationId: job.input.conversationId, name: file.name, mime, bytes: file.size })
        if (!started.ok) throw new Error(started.error)
        const stored = await db.storage.from(CHAT_BUCKET).uploadToSignedUrl(started.data.path, started.data.token, file, { contentType: mime })
        if (stored.error) throw new Error("Attachment upload failed. Please retry.")
        const finished = await finishAttachment({ uploadId: started.data.id })
        if (!finished.ok) throw new Error(finished.error)
        job.uploadIds[index] = finished.data.id
      }
      job.input.uploadIds = job.uploadIds.filter((value): value is string => !!value)
      const result = inline ? await sendDraft(job.input, job.draft.files) : await sendMessage(job.input)
      if (!result.ok) throw new Error(result.error)
      merge(job.input.conversationId, [result.data]); pending.current.delete(id); setError(""); if (job.draft.files.length) void load(job.input.conversationId); void refresh()
    } catch (problem) {
      setThreads(previous => ({ ...previous, [job.input.conversationId]: (previous[job.input.conversationId] ?? []).map(message => message.id === id && !message.seq ? { ...message, state: "failed" } : message) }))
      setError(problem instanceof Error ? problem.message : "Sending failed. Please retry.")
    } finally { inFlight.current.delete(id) }
  }
  function send(id: string, draft: MessageDraft): Promise<string | null> {
    const policy = messagePolicyError(draft.body)
    if (policy) return Promise.resolve(policy)
    if (pending.current.size >= 10) return Promise.resolve("Please wait for pending messages or retry failed messages first.")
    const clientId = newChatId()
    const message: LiveMessage = { id: clientId, conversationId: id, senderId: initial.viewer.id, body: draft.body, seq: 0, at: new Date().toISOString(), files: draft.files.map(file => { const url = URL.createObjectURL(file); urls.current.add(url); return { id: newChatId(), name: file.name, bytes: file.size, mime: file.type, kind: attachmentKind(file.type), url } }), reactions: [], state: "sending" }
    merge(id, [message]); pending.current.set(clientId, { input: { id: clientId, conversationId: id, body: draft.body, uploadIds: [] }, draft, uploadIds: [] }); void deliver(clientId)
    return Promise.resolve(null)
  }
  async function inboxAction(id: string, action: ChatInboxAction): Promise<string | null> {
    const result = await updateInbox({ conversationId: id, action })
    if (!result.ok) return result.error
    if (["clear", "delete"].includes(action)) { setThreads(previous => ({ ...previous, [id]: [] })); setSearches(previous => ({ ...previous, [id]: { query: "", results: [] } })); read.current.delete(id) }
    if (action === "mark_read") read.current.delete(id)
    await refresh()
    return null
  }
  async function preference(id: string, starred: boolean, muted: boolean) {
    setInbox(previous => ({ ...previous, conversations: previous.conversations.map(thread => thread.id === id ? { ...thread, starred, muted } : thread) }))
    const result = await saveChatPreferences({ conversationId: id, starred, muted })
    if (!result.ok) setError(result.error)
    void refresh()
  }
  async function startPrivate(creatorId: string) {
    const result = await startPrivateChat({ creatorId })
    if (!result.ok || !result.data) { setError(result.ok ? "Couldn’t open this conversation." : result.error); return null }
    await refresh(); open(result.data); return result.data
  }
  async function reaction(messageId: string, emoji: string) {
    const result = await reactToMessage({ messageId, emoji })
    if (!result.ok) setError(result.error)
    if (active.current) void load(active.current)
  }
  const search = useCallback(async (id: string, query: string) => {
    const version = ++searchVersion.current
    if (!query.trim()) { setSearches(previous => ({ ...previous, [id]: { query: "", results: [] } })); return }
    const result = await searchMessages({ conversationId: id, query: query.trim().slice(0, 100) })
    if (version !== searchVersion.current || !mounted.current) return
    if (result.ok) setSearches(previous => ({ ...previous, [id]: { query, results: result.data } }))
    else setError(result.error)
  }, [])
  const searchInbox = useCallback(async (query: string) => {
    const version = ++inboxSearchVersion.current
    if (!query.trim()) { setInboxMatches({ query: "", previews: {} }); return }
    const result = await findChatConversations({ query: query.trim().slice(0, 100) })
    if (!mounted.current || version !== inboxSearchVersion.current) return
    setInboxMatches({ query: query.trim(), previews: result.ok ? Object.fromEntries(result.data.map(row => [row.conversation_id, row.preview])) : {} })
    if (!result.ok) setError(result.error)
  }, [])
  return { inboxAction, inbox, threads, searches, search, inboxMatches, searchInbox, loading, hasEarlier, error, connected, refresh, open, markRead, send, retry: (id: string) => void deliver(id), preference, startPrivate, reaction, load }
}
