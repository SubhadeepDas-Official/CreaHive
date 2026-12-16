/** Labels and limits used only by the creator screens. */

export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024

/** How long a creator waits after approval before reporting that the brand has not paid. */
export const NON_PAYMENT_WAIT_MS = 3 * 24 * 60 * 60 * 1000

export const UPLOAD_ACCEPT = "video/mp4,video/quicktime,video/webm"

export const payBands = [
  { id: "any", label: "Any pay" },
  { id: "500-1500", label: "₹500 – ₹1,500" },
  { id: "1500-3000", label: "₹1,500 – ₹3,000" },
  { id: "3000-5000", label: "₹3,000 – ₹5,000" },
] as const

export const deadlineBands = [
  { id: "any", label: "Any deadline" },
  { id: "7", label: "Next 7 days" },
  { id: "30", label: "Next 30 days" },
] as const

/** Same column count as brand Explore. */
export const exploreGrid = "grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"

export const campaignFilterDefaults = {
  query: "",
  niche: "any",
  language: "any",
  pay: "any",
  deadline: "any",
  product: "any",
  showIneligible: false,
}

export const campaignSortOptions = [
  { id: "newest", label: "Newest" },
  { id: "match", label: "Best match" },
  { id: "pay-desc", label: "Pay: high to low" },
] as const

export const brandFilterDefaults = { query: "", category: "any", state: "any", stage: "any" }

export const brandSortOptions = [
  { id: "name-asc", label: "Name: A to Z" },
  { id: "name-desc", label: "Name: Z to A" },
] as const

export const myCampaignTabs: {
  id: string
  label: string
  statuses: string[]
}[] = [
  { id: "invited", label: "Invited", statuses: ["invited"] },
  { id: "applied", label: "Applied", statuses: ["applied"] },
  {
    id: "active",
    label: "Active",
    statuses: ["accepted", "submitted", "revision_requested", "approved"],
  },
  { id: "completed", label: "Completed", statuses: ["paid"] },
  {
    id: "closed",
    label: "Declined/Expired",
    statuses: ["declined", "withdrawn", "expired"],
  },
]

/** Canonical membership states that require creator attention. */
export const creatorActionStatuses = [
  "invited",
  "revision_requested",
  "approved",
] as const
