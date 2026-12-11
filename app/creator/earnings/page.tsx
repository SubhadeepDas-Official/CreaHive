import { Suspense } from "react"
import type { Metadata } from "next"
import { ListSkeleton } from "@/components/shared/list-skeleton"
import { EarningsScreen } from "@/features/creator/components/earnings-screen"
import { PreviewFrame } from "@/features/creator/components/preview-frame"
import { readListPreview } from "@/features/creator/preview"
import { getEarningsSummary } from "@/features/creator/queries"

export const metadata: Metadata = { title: "Earnings" }

export default function EarningsPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <EarningsContent searchParams={searchParams} />
    </Suspense>
  )
}

async function EarningsContent({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const preview = await readListPreview(searchParams)
  const earnings = await getEarningsSummary()
  return (
    <PreviewFrame preview={preview} emptyTitle="No earnings yet" emptyBody="Approved and paid campaigns will show up here.">
      <EarningsScreen earnings={earnings} />
    </PreviewFrame>
  )
}
