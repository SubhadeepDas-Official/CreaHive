import { Suspense } from "react"
import type { Metadata } from "next"
import { CreatorPageSkeleton } from "@/features/creator/components/page-skeleton"
import { ExploreScreen } from "@/features/creator/components/explore-screen"
import { PreviewFrame } from "@/components/shared/preview-frame"
import { readListPreview } from "@/lib/list-preview"
import { getExplorePage } from "@/features/creator/queries"

export const metadata: Metadata = { title: "Explore" }

export default function ExplorePage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  return (
    <Suspense fallback={<CreatorPageSkeleton screen="explore" />}>
      <ExploreContent searchParams={searchParams} />
    </Suspense>
  )
}

async function ExploreContent({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const preview = await readListPreview(searchParams)
  const data = await getExplorePage()
  return (
    <PreviewFrame preview={preview} emptyTitle="No campaigns yet" emptyBody="Live briefs will show up here.">
      <ExploreScreen campaigns={data.campaigns} brands={data.brands} />
    </PreviewFrame>
  )
}
