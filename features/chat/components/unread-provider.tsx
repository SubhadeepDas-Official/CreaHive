"use client"
import { createContext, useContext, useEffect, useState } from "react"
import { z } from "zod"
import { createBrowserSupabase } from "@/lib/supabase/browser"

import { manageChatPresence, type ChatPresence } from "@/features/chat/chat-presence"

const PresenceContext = createContext<ChatPresence>({})
export function useChatPresence() { return useContext(PresenceContext) }

const UnreadContext = createContext<number | null>(null)
export function useMessageUnread() { return useContext(UnreadContext) }

/** Global badges read the same persisted cursors as the inbox, including other tabs. */
export function adjustMessageUnread(delta: number) {
  window.dispatchEvent(new CustomEvent("creahive-message-unread", { detail: delta }))
}

export function UnreadProvider({ enabled, userId, initial = 0, children }: { enabled: boolean; userId: string; initial?: number; children: React.ReactNode }) {
  const [unread, setUnread] = useState(initial)
  const [presence, setPresence] = useState<ChatPresence>({})
  useEffect(() => {
    if (!enabled) return
    const db = createBrowserSupabase()
    if (!db) return
    let active = true, running = false, again = false
    const subscriptions = manageChatPresence(db, userId, (id, ids) => {
      if (active) setPresence(previous => ({ ...previous, [id]: ids }))
    })
    async function refresh() {
      if (!db || !active) return
      if (running) { again = true; return }
      running = true
      do {
        again = false
        const { data, error } = await db.rpc("chat_inbox_stats")
        const parsed = z.array(z.object({ conversation_id: z.string(), unread: z.number().nonnegative() })).safeParse(data)
        if (active && !error && parsed.success) {
          setUnread(parsed.data.reduce((sum, row) => sum + row.unread, 0))
          subscriptions.sync(parsed.data.map(row => row.conversation_id))
        }
      } while (active && again)
      running = false
    }
    const channel = db.channel(`chat-unread:${userId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, () => void refresh())
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "chat_members", filter: `user_id=eq.${userId}` }, () => void refresh())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_members", filter: `user_id=eq.${userId}` }, () => void refresh())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_preferences", filter: `user_id=eq.${userId}` }, () => void refresh())
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "chat_preferences", filter: `user_id=eq.${userId}` }, () => void refresh())
      .subscribe(status => { if (status === "SUBSCRIBED") void refresh() })
    const focus = () => { if (!document.hidden) void refresh() }
    const adjust = (event: Event) => {
      const delta = (event as CustomEvent<number>).detail
      if (typeof delta === "number" && delta !== 0) setUnread(value => Math.max(0, value + delta))
    }
    window.addEventListener("creahive-message-unread", adjust)
    window.addEventListener("focus", focus); window.addEventListener("online", focus); document.addEventListener("visibilitychange", focus)
    const recovery = window.setInterval(focus, 30_000)
    void refresh()
    return () => { active = false; subscriptions.close(); void db.removeChannel(channel); window.clearInterval(recovery); window.removeEventListener("creahive-message-unread", adjust); window.removeEventListener("focus", focus); window.removeEventListener("online", focus); document.removeEventListener("visibilitychange", focus) }
  }, [enabled, userId])
  return <UnreadContext.Provider value={enabled ? unread : null}><PresenceContext.Provider value={presence}>{children}</PresenceContext.Provider></UnreadContext.Provider>
}
