/** Sidebar counts for creator My Campaigns, saved in this browser. */

export const CREATOR_CAMPAIGN_COUNTS_EVENT = "creahive-creator-campaign-counts"

const COUNTS_KEY = "creahive-creator-campaign-counts"

let cachedRaw: string | null = null
let cachedCounts: Record<string, number> | null = null

/** Reads the last counts written after Accept, Decline, Withdraw, or Apply. */
export function readCreatorCampaignCounts(): Record<string, number> | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(COUNTS_KEY)
    if (!raw) {
      cachedRaw = null
      cachedCounts = null
      return null
    }
    if (raw === cachedRaw) return cachedCounts
    cachedRaw = raw
    cachedCounts = countsFromUnknown(JSON.parse(raw))
    return cachedCounts
  } catch {
    cachedRaw = null
    cachedCounts = null
    return null
  }
}

/** Saves counts and tells the open sidebar to refresh them. */
export function publishCreatorCampaignCounts(counts: Record<string, number>) {
  window.localStorage.setItem(COUNTS_KEY, JSON.stringify(counts))
  window.dispatchEvent(
    new CustomEvent(CREATOR_CAMPAIGN_COUNTS_EVENT, { detail: counts }),
  )
}

function countsFromUnknown(value: unknown): Record<string, number> | null {
  if (!value || typeof value !== "object") return null
  const counts: Record<string, number> = {}
  for (const [key, count] of Object.entries(value)) {
    if (!isCount(count)) return null
    counts[key] = count
  }
  return counts
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < 10000
}
