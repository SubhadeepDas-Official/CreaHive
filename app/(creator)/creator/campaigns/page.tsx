import { Suspense } from "react"
import type { Metadata } from "next"
import { CreatorPageSkeleton } from "@/features/creator/components/page-skeleton"
import { MyCampaignsScreen } from "@/features/creator/components/my-campaigns-screen"
import { PreviewFrame } from "@/components/shared/preview-frame"
import { readListPreview } from "@/lib/list-preview"
import { creatorCampaignView } from "@/features/creator/campaign-views"
import { getMyCampaigns } from "@/features/creator/queries"

export const metadata: Metadata = { title: "My Campaigns" }

export default function MyCampaignsPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string; tab?: string }>
}) {
  return (
    <Suspense fallback={<CreatorPageSkeleton screen="campaigns" />}>
      <CampaignsContent searchParams={searchParams} />
    </Suspense>
  )
}

async function CampaignsContent({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string; tab?: string }>
}) {
  const preview = await readListPreview(searchParams)
  const campaigns = await getMyCampaigns()
  const initialTab = creatorCampaignView((await searchParams).tab).id
  return (
    <PreviewFrame
      preview={preview}
      emptyTitle="No campaigns yet"
      emptyBody="Apply from Explore, or wait for an invite."
    >
      <MyCampaignsScreen campaigns={campaigns} initialTab={initialTab} />
    </PreviewFrame>
  )
}
