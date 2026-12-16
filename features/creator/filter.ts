import { inRange } from "@/lib/date-range"
/** Filters for Explore and Earnings. They run on the lists the queries already returned. */

import type { EarningRow, ExploreBrand, ExploreCampaign } from "@/features/creator/types"

const day = 24 * 60 * 60 * 1000

export type CampaignFilter = {
  query: string
  niche: string
  language: string
  pay: string
  deadline: string
  product: string
  showIneligible: boolean
}

export type CampaignSort = "newest" | "match" | "pay-desc"
export type BrandSort = "name-asc" | "name-desc"

export function filterCampaigns(items: ExploreCampaign[], filters: CampaignFilter, sort: CampaignSort = "newest") {
  const query = filters.query.trim().toLowerCase()
  const next = items.filter((item) => matchesCampaign(item, filters, query))
  next.sort((a, b) => compareCampaigns(a, b, sort))
  return next
}

export function filterBrands(
  items: ExploreBrand[],
  filters: { query: string; category: string; state: string; stage: string },
  sort: BrandSort = "name-asc",
) {
  const query = filters.query.trim().toLowerCase()
  return items
    .filter((item) => {
      if (filters.category !== "any" && item.categoryId !== filters.category) return false
      if (filters.state !== "any" && item.stateId !== filters.state) return false
      if (filters.stage !== "any" && item.stageId !== filters.stage) return false
      if (query && !item.name.toLowerCase().includes(query)) return false
      return true
    })
    .sort((a, b) => (sort === "name-desc" ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name)))
}

export function filterEarnings(items: EarningRow[], status: string, range: string) {
  return items.filter((item) => {
    if (status !== "any" && item.status !== status) return false
    return inRange(item.at, range)
  })
}

function matchesCampaign(item: ExploreCampaign, filters: CampaignFilter, query: string) {
  if (!filters.showIneligible && !item.eligible) return false
  if (filters.niche !== "any" && !item.nicheIds.includes(filters.niche)) return false
  if (filters.language !== "any" && !item.languageIds.includes(filters.language)) return false
  if (!inPay(item.payPaise, filters.pay)) return false
  if (!inDeadline(item.deadlineAt, filters.deadline)) return false
  if (filters.product === "yes" && !item.productProvided) return false
  if (filters.product === "no" && item.productProvided) return false
  if (query && !`${item.title} ${item.brandName}`.toLowerCase().includes(query)) return false
  return true
}

function compareCampaigns(a: ExploreCampaign, b: ExploreCampaign, sort: CampaignSort) {
  if (sort === "match") return b.matchScore - a.matchScore || b.payPaise - a.payPaise
  if (sort === "pay-desc") return b.payPaise - a.payPaise
  return Date.parse(b.createdAt) - Date.parse(a.createdAt)
}

function inPay(paise: number, band: string) {
  const rupees = paise / 100
  if (band === "500-1500") return rupees >= 500 && rupees < 1500
  if (band === "1500-3000") return rupees >= 1500 && rupees < 3000
  if (band === "3000-5000") return rupees >= 3000 && rupees <= 5000
  return true
}

function inDeadline(iso: string, band: string) {
  if (band === "any") return true
  const days = band === "7" ? 7 : 30
  const delta = Date.parse(iso) - Date.now()
  return delta >= 0 && delta <= days * day
}
