"use client"

import { useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { Tabs } from "@/components/shared/tabs"
import { ExploreBrands } from "@/features/creator/components/explore-brands"
import { ExploreCampaigns } from "@/features/creator/components/explore-campaigns"
import type { ExploreBrand, ExploreCampaign } from "@/features/creator/types"

/** Explore switches between campaigns and brands. */

export function ExploreScreen({ campaigns, brands }: { campaigns: ExploreCampaign[]; brands: ExploreBrand[] }) {
  const [tab, setTab] = useState("campaigns")
  return (
    <div className="grid gap-4">
      <PageHeader title="Explore" subtitle="Live campaigns and the brands behind them." />
      <Tabs
        label="Explore"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "campaigns", label: "Campaigns", count: campaigns.length },
          { id: "brands", label: "Brands", count: brands.length },
        ]}
      />
      {tab === "brands" ? <ExploreBrands brands={brands} /> : <ExploreCampaigns campaigns={campaigns} />}
    </div>
  )
}
