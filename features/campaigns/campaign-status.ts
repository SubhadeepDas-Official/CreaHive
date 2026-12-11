/**
 * Campaign and application statuses.
 * The same words are Postgres enums in the campaigns migration.
 * Labels are for the screens we have not built yet.
 */

export const campaignStatuses = [
  "draft",
  "awaiting_funding",
  "live",
  "closed",
  "completed",
  "cancelled",
] as const

export type CampaignStatus = (typeof campaignStatuses)[number]

export const campaignStatusLabels: Record<CampaignStatus, string> = {
  draft: "Draft",
  awaiting_funding: "Awaiting funding",
  live: "Live",
  closed: "Closed",
  completed: "Completed",
  cancelled: "Cancelled",
}

export const campaignCreatorStatuses = [
  "invited",
  "applied",
  "accepted",
  "submitted",
  "revision_requested",
  "approved",
  "paid",
  "declined",
  "withdrawn",
  "expired",
] as const

export type CampaignCreatorStatus = (typeof campaignCreatorStatuses)[number]

export const campaignCreatorStatusLabels: Record<CampaignCreatorStatus, string> = {
  invited: "Invited",
  applied: "Applied",
  accepted: "Accepted",
  submitted: "Submitted",
  revision_requested: "Revision requested",
  approved: "Approved",
  paid: "Paid",
  declined: "Declined",
  withdrawn: "Withdrawn",
  expired: "Expired",
}

/** These hold a spot. An application that is only "applied" does not. */
export const campaignSpotStatuses = [
  "accepted",
  "submitted",
  "revision_requested",
  "approved",
  "paid",
] as const satisfies readonly CampaignCreatorStatus[]
