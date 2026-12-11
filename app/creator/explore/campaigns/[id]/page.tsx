import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { CampaignDetailScreen } from "@/features/creator/components/campaign-detail"
import { getCampaignDetail } from "@/features/creator/queries"

export const metadata: Metadata = { title: "Campaign" }

export default async function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const detail = await getCampaignDetail(id)
  if (!detail) notFound()
  return <CampaignDetailScreen detail={detail} />
}
