import { Suspense } from "react"
import type { Metadata } from "next"
import { ListSkeleton } from "@/components/shared/list-skeleton"
import { ExploreScreen } from "@/features/creator/components/explore-screen"
import { PreviewFrame } from "@/features/creator/components/preview-frame"
import { readListPreview } from "@/features/creator/preview"
import { getExplorePage } from "@/features/creator/queries"

export const metadata: Metadata = { title: "Explore" }

export default function ExplorePage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  return (
    <Suspense fallback={<ListSkeleton />}>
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
