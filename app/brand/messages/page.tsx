/** Thin brand route: data and UI live in features/brand. */
import { BrandPageFrame } from "@/features/brand/components/page-frame"

import { MessagingEntry } from "@/features/chat/components/messaging-entry"
import { BrandMessagesScreen } from "@/features/brand/components/messages-screen"

export const metadata = { title: "Messages · Brand" }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>
}) {
  return (
    <BrandPageFrame
      screen="messages"
      searchParams={searchParams}
      render={({ data }) => <MessagingEntry fallback={<BrandMessagesScreen data={data} />} />}
    />
  )
}
