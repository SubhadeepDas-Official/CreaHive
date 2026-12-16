/** Read and unread notices. */

import { EmptyState } from "@/components/shared/empty-state"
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
  const unread = notes.some((note) => note.unread)
  return (
    <div className="grid gap-4">
      <PageHeader title="Notifications" subtitle="Unread items have a green dot." />
      <MarkAllReadButton markAll={markAll} disabled={!unread} />
      {notes.length === 0 ? (
        <EmptyState title="No notifications" body="Invites, revisions, and payouts will show up here." />
      ) : (
        <ul className="grid gap-2">
          {notes.map((note) => (
            <li key={note.id}>
              <NotificationItem href={note.href} title={note.title} body={note.body} when={note.when} unread={note.unread} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
