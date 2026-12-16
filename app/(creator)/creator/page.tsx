import { Suspense } from "react"
import type { Metadata } from "next"
import { CreatorPageSkeleton } from "@/features/creator/components/page-skeleton"
import { HomeScreen } from "@/features/creator/components/home-screen"
import { PreviewFrame } from "@/components/shared/preview-frame"
import { readListPreview } from "@/lib/list-preview"
import { getCreatorHome } from "@/features/creator/queries"

export const metadata: Metadata = { title: "Home" }

export default function CreatorHomePage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  return (
    <Suspense fallback={<CreatorPageSkeleton screen="home" />}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  )
}

async function HomeContent({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const preview = await readListPreview(searchParams)
  const home = await getCreatorHome()
  return (
    <PreviewFrame preview={preview} emptyTitle="Nothing on your home yet" emptyBody="Invites and matching campaigns will show up here.">
      <HomeScreen home={home} />
    </PreviewFrame>
  )
}
