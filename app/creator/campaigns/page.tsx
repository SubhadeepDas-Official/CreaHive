import { Suspense } from "react"
import type { Metadata } from "next"
import { ListSkeleton } from "@/components/shared/list-skeleton"
import { MyCampaignsScreen } from "@/features/creator/components/my-campaigns-screen"
import { PreviewFrame } from "@/features/creator/components/preview-frame"
import { readListPreview } from "@/features/creator/preview"
import { getMyCampaigns } from "@/features/creator/queries"

export const metadata: Metadata = { title: "My Campaigns" }

export default function MyCampaignsPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <CampaignsContent searchParams={searchParams} />
    </Suspense>
  )
}

async function CampaignsContent({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const preview = await readListPreview(searchParams)
  const campaigns = await getMyCampaigns()
  return (
    <PreviewFrame preview={preview} emptyTitle="No campaigns yet" emptyBody="Apply from Explore, or wait for an invite.">
      <MyCampaignsScreen campaigns={campaigns} />
    </PreviewFrame>
  )
}
