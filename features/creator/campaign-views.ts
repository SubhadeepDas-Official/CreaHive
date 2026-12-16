/** Which creator campaigns belong in each My Campaigns submenu. */

import {
  creatorActionStatuses,
  myCampaignTabs,
} from "@/features/creator/constants"

const views = [
  ...myCampaignTabs,
  {
    id: "attention",
    label: "Needs attention",
    statuses: [...creatorActionStatuses],
  },
]

/** Counts for the sidebar. One campaign can be in Active and Needs attention. */
export function creatorCampaignCounts(statuses: readonly string[]) {
  return Object.fromEntries(
    views.map((view) => [
      view.id,
      statuses.filter((status) => view.statuses.includes(status)).length,
    ]),
  )
}

/** The submenu the page should open. Unknown values fall back to Invited. */
export function creatorCampaignView(tab: string | undefined) {
  return views.find((view) => view.id === tab) ?? views[0]
}
