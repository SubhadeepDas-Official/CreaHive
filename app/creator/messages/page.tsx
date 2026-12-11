import { Suspense } from "react"
import type { Metadata } from "next"
import { ListSkeleton } from "@/components/shared/list-skeleton"
import { MessagesScreen } from "@/features/creator/components/messages-screen"
import { PreviewFrame } from "@/features/creator/components/preview-frame"
import { readListPreview } from "@/features/creator/preview"
import { getConversations } from "@/features/creator/queries"

export const metadata: Metadata = { title: "Messages" }

export default function MessagesPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <MessagesContent searchParams={searchParams} />
    </Suspense>
  )
}

async function MessagesContent({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const preview = await readListPreview(searchParams)
  const conversations = await getConversations()
  return (
    <PreviewFrame preview={preview} emptyTitle="No messages yet" emptyBody="A thread opens when a brand invites you or accepts your application.">
      <MessagesScreen conversations={conversations} />
    </PreviewFrame>
  )
}
