"use client"

/** Creator Explore uses the brand Explore header, filters, sort, and card grid. */

import { useMemo, useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { Tabs } from "@/components/shared/tabs"
import { ExploreBrands } from "@/features/creator/components/explore-brands"
import { ExploreCampaigns } from "@/features/creator/components/explore-campaigns"
import { ExploreDiscovery } from "@/features/creator/components/explore-discovery"
import { BrandExploreFilters, CampaignExploreFilters } from "@/features/creator/components/explore-filters"
import { brandFilterDefaults, brandSortOptions, campaignFilterDefaults, campaignSortOptions } from "@/features/creator/constants"
import { filterBrands, filterCampaigns, type BrandSort, type CampaignFilter, type CampaignSort } from "@/features/creator/filter"
import type { ExploreBrand, ExploreCampaign } from "@/features/creator/types"

export function ExploreScreen({ campaigns, brands }: { campaigns: ExploreCampaign[]; brands: ExploreBrand[] }) {
  const [tab, setTab] = useState("campaigns")
  const [campaignFilters, setCampaignFilters] = useState<CampaignFilter>({ ...campaignFilterDefaults })
  const [campaignSort, setCampaignSort] = useState<CampaignSort>("newest")
  const [brandFilters, setBrandFilters] = useState({ ...brandFilterDefaults })
  const [brandSort, setBrandSort] = useState<BrandSort>("name-asc")
  const visibleCampaigns = useMemo(() => filterCampaigns(campaigns, campaignFilters, campaignSort), [campaigns, campaignFilters, campaignSort])
  const visibleBrands = useMemo(() => filterBrands(brands, brandFilters, brandSort), [brands, brandFilters, brandSort])
  const campaignsTab = tab !== "brands"
  return (
    <div className="grid gap-4">
      <PageHeader
        title={campaignsTab ? "Explore campaigns" : "Explore brands"}
        subtitle={campaignsTab ? "Find a brief that fits your next video." : "See the brands posting live campaigns."}
        action={campaignsTab ? (
          <ExploreDiscovery
            filterLabel="Filter campaigns"
            sortLabel="Campaign sort order"
            active={activeCampaignFilters(campaignFilters)}
            resultCount={visibleCampaigns.length}
            noun="campaigns"
            sort={campaignSort}
            sortOptions={campaignSortOptions}
            onReset={() => setCampaignFilters({ ...campaignFilterDefaults })}
            onSort={(id) => setCampaignSort(id as CampaignSort)}
          >
            <CampaignExploreFilters values={campaignFilters} onChange={(key, value) => setCampaignFilters((current) => ({ ...current, [key]: value }))} />
          </ExploreDiscovery>
        ) : (
          <ExploreDiscovery
            filterLabel="Filter brands"
            sortLabel="Brand sort order"
            active={activeBrandFilters(brandFilters)}
            resultCount={visibleBrands.length}
            noun="brands"
            sort={brandSort}
            sortOptions={brandSortOptions}
            onReset={() => setBrandFilters({ ...brandFilterDefaults })}
            onSort={(id) => setBrandSort(id as BrandSort)}
          >
            <BrandExploreFilters values={brandFilters} onChange={(key, value) => setBrandFilters((current) => ({ ...current, [key]: value }))} />
          </ExploreDiscovery>
        )}
      />
      <Tabs
        label="Explore"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "campaigns", label: "Campaigns", count: campaigns.length },
          { id: "brands", label: "Brands", count: brands.length },
        ]}
      />
      <p className="text-sm text-white/60">{campaignsTab ? "All campaigns" : "All brands"}</p>
      <p className="text-xs text-white/60">{campaignsTab ? `${visibleCampaigns.length} campaigns match` : `${visibleBrands.length} brands match`}</p>
      {campaignsTab ? <ExploreCampaigns campaigns={visibleCampaigns} /> : <ExploreBrands brands={visibleBrands} />}
    </div>
  )
}

function activeCampaignFilters(filters: CampaignFilter) {
  const chosen = [filters.query, filters.niche, filters.language, filters.pay, filters.deadline, filters.product]
  return chosen.filter((value) => value.trim() && value !== "any").length + (filters.showIneligible ? 1 : 0)
}

function activeBrandFilters(filters: { query: string; category: string; state: string; stage: string }) {
  return [filters.query, filters.category, filters.state, filters.stage].filter((value) => value.trim() && value !== "any").length
}
