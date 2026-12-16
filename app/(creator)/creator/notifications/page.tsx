import { Suspense } from "react"
import type { Metadata } from "next"
import { CreatorPageSkeleton } from "@/features/creator/components/page-skeleton"
import { NotificationsScreen } from "@/features/creator/components/notifications-screen"
import { PreviewFrame } from "@/components/shared/preview-frame"
import { readListPreview } from "@/lib/list-preview"
import { getNotifications } from "@/features/creator/queries"
import { markAllNotificationsRead } from "@/features/notifications/actions"

export const metadata: Metadata = { title: "Notifications" }

export default function NotificationsPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  return (
    <Suspense fallback={<CreatorPageSkeleton screen="notifications" />}>
      <NotesContent searchParams={searchParams} />
    </Suspense>
  )
}

async function NotesContent({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const preview = await readListPreview(searchParams)
  const notes = await getNotifications()
  return (
    <PreviewFrame preview={preview} emptyTitle="No notifications" emptyBody="Invites, revisions, and payouts will show up here.">
      <NotificationsScreen notes={notes} markAll={markAllNotificationsRead} />
    </PreviewFrame>
  )
}
