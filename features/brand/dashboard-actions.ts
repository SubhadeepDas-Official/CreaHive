/** The same action rules power the dashboard preview and full campaign task list. */
import type { BrandCampaignViewData } from "@/features/brand/types"

export function brandDashboardActions(data: BrandCampaignViewData) {
  return data.campaigns.flatMap((campaign) => {
    const members = data.memberships.filter(
      (item) => item.campaignId === campaign.id
    )
    const applicants = members.filter(
      (item) => item.status === "applied"
    ).length
    return [
      ...(applicants
        ? [
            {
              id: `${campaign.id}-applicants`,
              campaign,
              text: `${applicants} applicants to review`,
              status: "applied" as const,
              deadline: null,
            },
          ]
        : []),
      ...members
        .filter((item) => item.status === "submitted")
        .map((item) => ({
          id: item.id,
          campaign,
          text: `Review ${data.creators.find((person) => person.id === item.creatorId)?.display_name ?? "creator"}'s submission`,
          deadline: item.reviewDeadline,
          status: "submitted" as const,
        })),
      ...(campaign.status === "awaiting_funding"
        ? [
            {
              id: `${campaign.id}-funding`,
              campaign,
              text: "Campaign awaiting funding",
              status: "awaiting_funding" as const,
              deadline: null,
            },
          ]
        : []),
    ]
  })
}
