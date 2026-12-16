/** Public brand card. Campaigns from this brand link back into Explore. */

import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BrandProfileSummary } from "@/components/shared/brand-profile-summary"
import { PageHeader } from "@/components/shared/page-header"
import { CampaignCard } from "@/components/shared/campaign-card"
import { getBrandPage } from "@/features/creator/queries"
import { waitForLoadingPreview } from "@/lib/list-preview"

export const metadata: Metadata = { title: "Brand" }

export default async function BrandProfilePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ preview?: string }> }) {
  await waitForLoadingPreview(searchParams)
  const { id } = await params
  const brand = await getBrandPage(id)
  if (!brand) notFound()
  return (
    <div className="grid gap-4">
      <PageHeader title={brand.name} subtitle={`${brand.categoryLabel} · ${brand.city}, ${brand.stateLabel}`} />
      <BrandProfileSummary initials={brand.initials} stage={brand.stageLabel} description={brand.description} shipping={brand.shipsLabel} />
      <h2 className="text-lg font-semibold">Campaigns</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {brand.campaigns.map((campaign) => (
          <CampaignCard key={campaign.id} {...campaign} niches={campaign.nicheLabels} />
        ))}
      </div>
    </div>
  )
}
