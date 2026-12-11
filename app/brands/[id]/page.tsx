/** Public brand card. Campaigns from this brand link back into Explore. */

import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { glassPanel } from "@/components/shared/glass"
import { PageHeader } from "@/components/shared/page-header"
import { logoutAction } from "@/features/auth/actions"
import { CampaignCard } from "@/components/shared/campaign-card"
import { CreatorFrame } from "@/features/creator/components/creator-frame"
import { getBrandPage } from "@/features/creator/queries"

export const metadata: Metadata = { title: "Brand" }

export default async function BrandProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const brand = await getBrandPage(id)
  if (!brand) notFound()
  return (
    <CreatorFrame logout={logoutAction}>
      <div className="grid gap-4">
        <PageHeader title={brand.name} subtitle={`${brand.categoryLabel} · ${brand.city}, ${brand.stateLabel}`} />
        <section className={`grid gap-3 p-5 ${glassPanel}`}>
          <span className="grid size-14 place-items-center rounded-3xl bg-hive-lime text-lg font-semibold text-zinc-950">{brand.initials}</span>
          <p className="text-sm text-hive-lime">{brand.stageLabel}</p>
          <p className="text-sm leading-6">{brand.description}</p>
          <p className="text-sm text-white/70">{brand.shipsLabel}</p>
        </section>
        <h2 className="text-lg font-semibold">Campaigns</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {brand.campaigns.map((campaign) => (
            <CampaignCard key={campaign.id} {...campaign} niches={campaign.nicheLabels} />
          ))}
        </div>
      </div>
    </CreatorFrame>
  )
}
