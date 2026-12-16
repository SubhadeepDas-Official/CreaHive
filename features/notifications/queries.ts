import "server-only"

/** Reads the signed-in user's notices. A missing table returns an empty list. */

import { z } from "zod"

type NotificationQuery = {
  from(table: "notifications"): {
    select(columns: string): {
      eq(column: "user_id", value: string): {
        order(column: "created_at", options: { ascending: boolean }): {
          limit(count: number): PromiseLike<{ data: unknown[] | null; error: unknown }>
        }
      }
    }
  }
}

const notificationRow = z.object({
  id: z.uuid(),
  title: z.string(),
  body: z.string(),
  href: z.string().startsWith("/"),
  read_at: z.string().nullable(),
  created_at: z.string(),
}).strict()

export type ListedNotification = {
  id: string
  href: string
  campaignId: string
  title: string
  body: string
  at: string
  unread: boolean
}

/** Newest notices for one user. Other people's rows never come back. */
export async function listNotifications(
  db: { from(table: string): unknown },
  userId: string,
): Promise<ListedNotification[]> {
  const query = db as NotificationQuery
  const result = await query
    .from("notifications")
    .select("id, title, body, href, read_at, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50)
  if (result.error || !result.data) return []
  return result.data.flatMap((item) => {
    const parsed = notificationRow.safeParse(item)
    if (!parsed.success) return []
    const campaign = parsed.data.href.match(/\/campaigns\/([0-9a-f-]{36})/i)
    return [{
      id: parsed.data.id,
      href: parsed.data.href,
      campaignId: campaign?.[1] ?? "",
      title: parsed.data.title,
      body: parsed.data.body,
      at: parsed.data.created_at,
      unread: parsed.data.read_at === null,
    }]
  })
}
