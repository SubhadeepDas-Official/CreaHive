/** Tabs group existing status values; no new campaign states are introduced. */
import {
  campaignStatusLabels,
  type CampaignStatus,
} from "@/features/campaigns/campaign-status"

export const brandCampaignTabs: {
  id: CampaignStatus
  label: string
  statuses: CampaignStatus[]
}[] = [
  { id: "draft", label: campaignStatusLabels.draft, statuses: ["draft"] },
  {
    id: "awaiting_funding",
    label: campaignStatusLabels.awaiting_funding,
    statuses: ["awaiting_funding"],
  },
  { id: "live", label: campaignStatusLabels.live, statuses: ["live"] },
  {
    id: "completed",
    label: campaignStatusLabels.completed,
    statuses: ["closed", "completed"],
  },
  {
    id: "cancelled",
    label: campaignStatusLabels.cancelled,
    statuses: ["cancelled"],
  },
]

export const workspaceTabs = [
  { id: "overview", label: "Overview" },
  { id: "applicants", label: "Applicants" },
  { id: "submissions", label: "Creators & submissions" },
  { id: "payments", label: "Payments" },
]

export const brandCampaignGrid = "grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"

/** Full-list views reached from Home; these are filters, not campaign statuses. */
export const brandTaskViews = [
  { id: "attention", label: "Needs attention" },
  { id: "review", label: "Submissions to review" },
] as const

export const creatorFilterDefaults = {
  query: "",
  followersMin: "",
  followersMax: "",
  niche: "any",
  language: "any",
  state: "any",
  city: "",
  priceMin: "",
  priceMax: "",
  turnaround: "",
}
export const creatorSortOptions = [
  { id: "followers-desc", label: "Followers: high to low" },
  { id: "followers-asc", label: "Followers: low to high" },
  { id: "price-asc", label: "Starting price: low to high" },
] as const
