/** Colours for campaign labels. The words themselves live in campaign-status. */

import type { BadgeTone } from "@/components/shared/status-badge"
import type { CampaignCreatorStatus } from "@/features/campaigns/campaign-status"

const statusTones: Record<CampaignCreatorStatus, BadgeTone> = {
  invited: "amber",
  applied: "sky",
  accepted: "lime",
  submitted: "teal",
  revision_requested: "violet",
  approved: "emerald",
  paid: "lime",
  declined: "rose",
  withdrawn: "red",
  expired: "zinc",
}

/** One colour per status so a list can be scanned without reading every word. */
export function creatorTone(status: CampaignCreatorStatus): BadgeTone {
  return statusTones[status]
}
