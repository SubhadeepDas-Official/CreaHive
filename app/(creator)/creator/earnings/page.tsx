import { Suspense } from "react"
import type { Metadata } from "next"
import { CreatorPageSkeleton } from "@/features/creator/components/page-skeleton"
import { EarningsScreen } from "@/features/creator/components/earnings-screen"
import { PreviewFrame } from "@/components/shared/preview-frame"
import { readListPreview } from "@/lib/list-preview"
import { getEarningsSummary } from "@/features/creator/queries"

export const metadata: Metadata = { title: "Earnings" }

export default function EarningsPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  return (
    <Suspense fallback={<CreatorPageSkeleton screen="earnings" />}>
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
