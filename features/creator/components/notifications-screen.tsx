"use client"

/** Read and unread notices. Mark all read clears the bell immediately. */

import { useState } from "react"
import { EmptyState } from "@/components/shared/empty-state"
import { useClearNotifications } from "@/features/notifications/components/unread-provider"
import { MarkAllReadButton } from "@/components/shared/mark-all-read"
import { NotificationItem } from "@/components/shared/notification-item"
import { PageHeader } from "@/components/shared/page-header"
import type { CreatorNotification } from "@/features/creator/types"

export function NotificationsScreen({
  notes,
  markAll,
}: {
  notes: CreatorNotification[]
  markAll: () => Promise<{ ok: boolean; message: string }>
}) {
  const clearBadge = useClearNotifications()
  const [readIds, setReadIds] = useState<string[]>([])
  const visible = notes.map((note) => ({ ...note, unread: note.unread && !readIds.includes(note.id) }))
  const unread = visible.some((note) => note.unread)
  return (
    <div className="grid gap-4">
      <PageHeader title="Notifications" subtitle="Unread items have a green dot." />
      <MarkAllReadButton
        markAll={markAll}
        disabled={!unread}
        onCleared={() => {
          clearBadge()
          setReadIds(notes.map((note) => note.id))
        }}
      />
      {notes.length === 0 ? (
        <EmptyState title="No notifications" body="Invites, revisions, and payouts will show up here." />
      ) : (
        <ul className="grid gap-2">
          {visible.map((note) => (
            <li key={note.id}>
              <NotificationItem href={note.href} title={note.title} body={note.body} when={note.when} unread={note.unread} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
