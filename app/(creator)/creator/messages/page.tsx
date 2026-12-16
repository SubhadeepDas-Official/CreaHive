import { Suspense } from "react"
import type { Metadata } from "next"
import { CreatorPageSkeleton } from "@/features/creator/components/page-skeleton"
import { MessagingEntry } from "@/features/chat/components/messaging-entry"
import { MessagesScreen } from "@/features/creator/components/messages-screen"
import { PreviewFrame } from "@/components/shared/preview-frame"
import { readListPreview } from "@/lib/list-preview"
import { getConversations } from "@/features/creator/queries"

export const metadata: Metadata = { title: "Messages" }

export default function MessagesPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  return (
    <Suspense fallback={<CreatorPageSkeleton screen="messages" />}>
      <MessagesContent searchParams={searchParams} />
    </Suspense>
  )
}

async function MessagesContent({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const preview = await readListPreview(searchParams)
  const conversations = await getConversations()
  return (
    <PreviewFrame preview={preview} emptyTitle="No messages yet" emptyBody="A thread opens when a brand invites you or accepts your application.">
      <MessagingEntry fallback={<MessagesScreen conversations={conversations} />} />
    </PreviewFrame>
  )
}
