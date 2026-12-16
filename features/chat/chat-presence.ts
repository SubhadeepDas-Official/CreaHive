import type { RealtimeChannel } from "@supabase/supabase-js"
import type { createBrowserSupabase } from "@/lib/supabase/browser"

export type ChatPresence = Record<string, string[] | null>

/** Join only private channels the dashboard user's membership permits. */
export function manageChatPresence(
  db: NonNullable<ReturnType<typeof createBrowserSupabase>>,
  userId: string,
  update: (conversationId: string, online: string[] | null) => void,
) {
  const channels = new Map<string, RealtimeChannel>()
  function remove(id: string, channel: RealtimeChannel) {
    channels.delete(id)
    void db.removeChannel(channel)
    update(id, null)
  }
  return {
    sync(conversationIds: string[]) {
      const activeIds = new Set(conversationIds)
      for (const [id, channel] of channels) {
        if (!activeIds.has(id)) remove(id, channel)
      }
      for (const id of activeIds) {
        if (channels.has(id)) continue
        const channel = db.channel(`chat-presence:${id}`, { config: { private: true, presence: { key: userId } } })
        channels.set(id, channel)
        channel.on("presence", { event: "sync" }, () => {
          if (channels.get(id) === channel) update(id, Object.keys(channel.presenceState()))
        }).subscribe(status => {
          if (channels.get(id) !== channel) return
          if (status === "SUBSCRIBED") {
            void channel.track({ active: true })
          } else {
            update(id, null)
          }
        })
      }
    },
    close() {
      for (const [id, channel] of channels) remove(id, channel)
    },
  }
}
