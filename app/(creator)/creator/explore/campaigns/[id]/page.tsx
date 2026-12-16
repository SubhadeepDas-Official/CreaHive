import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { CampaignDetailScreen } from "@/features/creator/components/campaign-detail"
import { getCampaignDetail } from "@/features/creator/queries"
import { waitForLoadingPreview } from "@/lib/list-preview"

export const metadata: Metadata = { title: "Campaign" }

export default async function CampaignDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ preview?: string }> }) {
  await waitForLoadingPreview(searchParams)
  const { id } = await params
  const detail = await getCampaignDetail(id)
  if (!detail) notFound()
  return <CampaignDetailScreen detail={detail} />
}
