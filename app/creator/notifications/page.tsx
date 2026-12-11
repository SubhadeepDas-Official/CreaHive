import { Suspense } from "react"
import type { Metadata } from "next"
import { ListSkeleton } from "@/components/shared/list-skeleton"
import { NotificationsScreen } from "@/features/creator/components/notifications-screen"
import { PreviewFrame } from "@/features/creator/components/preview-frame"
import { readListPreview } from "@/features/creator/preview"
import { getNotifications } from "@/features/creator/queries"

export const metadata: Metadata = { title: "Notifications" }

export default function NotificationsPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <NotesContent searchParams={searchParams} />
    </Suspense>
  )
}

async function NotesContent({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const preview = await readListPreview(searchParams)
  const notes = await getNotifications()
  return (
    <PreviewFrame preview={preview} emptyTitle="No notifications" emptyBody="Invites, revisions, and payouts will show up here.">
      <NotificationsScreen notes={notes} />
    </PreviewFrame>
  )
}
