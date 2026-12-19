"use client"

/** Live unread count for the bell. The number comes from this user's own rows. */

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react"
import { createBrowserSupabase } from "@/lib/supabase/browser"

const UnreadContext = createContext<number | null>(null)
const ClearContext = createContext<() => void>(() => {})

export function useNotificationUnread() {
  return useContext(UnreadContext)
}

/** Drops the bell to zero as soon as Mark all read succeeds. */
export function useClearNotifications() {
  return useContext(ClearContext)
}

export function NotificationUnreadProvider({
  userId,
  initial,
  children,
}: {
  userId: string
  initial: number
  children: React.ReactNode
}) {
  const [unread, setUnread] = useState(initial)
  const epoch = useRef(0)
  const clear = useCallback(() => {
    epoch.current += 1
    setUnread(0)
  }, [])

  useEffect(() => {
    const db = createBrowserSupabase()
    if (!db) return
    let active = true
    let running = false
    let again = false

    async function refresh() {
      if (!db || !active) return
      if (running) {
        again = true
        return
      }
      running = true
      do {
        again = false
        const token = epoch.current
        const result = await db
          .from("notifications")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId)
          .is("read_at", null)
        if (!active || token !== epoch.current) continue
        if (!result.error && typeof result.count === "number") setUnread(result.count)
      } while (active && again)
      running = false
    }

    const channel = db
      .channel(`notifications-unread:${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        () => void refresh(),
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") void refresh()
      })

    const focus = () => {
      if (!document.hidden) void refresh()
    }
    window.addEventListener("focus", focus)
    window.addEventListener("online", focus)
    document.addEventListener("visibilitychange", focus)
    void refresh()

    return () => {
      active = false
      void db.removeChannel(channel)
      window.removeEventListener("focus", focus)
      window.removeEventListener("online", focus)
      document.removeEventListener("visibilitychange", focus)
    }
  }, [userId])

  return (
    <UnreadContext.Provider value={unread}>
      <ClearContext.Provider value={clear}>{children}</ClearContext.Provider>
    </UnreadContext.Provider>
  )
}
