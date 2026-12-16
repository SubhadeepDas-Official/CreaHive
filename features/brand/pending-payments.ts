/** Payout readiness is derived from existing work states, without counting paid creators. */
import { holdingSpots } from "@/features/brand/presentation"
import type {
  BrandData,
  BrandPendingSection,
  BrandPendingStage,
} from "@/features/brand/types"

export function brandPendingPayments(data: BrandData): BrandPendingSection[] {
  const unpaid = holdingSpots(data.memberships).filter(
    (item) => item.status !== "paid"
  )
  const stageFor = (status: string): BrandPendingStage =>
    status === "approved"
      ? "ready"
      : status === "submitted"
        ? "review"
        : "progress"
  const sections: Pick<
    BrandPendingSection,
    "id" | "label" | "title" | "nextStep"
  >[] = [
    {
      id: "ready",
      label: "Ready",
      title: "Ready to pay",
      nextStep: data.paymentsEnabled
        ? "Approved content; creator payouts are outstanding."
        : "Pay the creator directly, then mark the video as paid.",
    },
    {
      id: "review",
      label: "Review",
      title: "Awaiting your review",
      nextStep: "Review submitted content before a payout becomes ready.",
    },
    {
      id: "progress",
      label: "In progress",
      title: "Work in progress",
      nextStep: "Content delivery or revisions are due before payment.",
    },
  ]
  return sections.map((section) => {
    const groups = data.campaigns.flatMap((campaign) => {
      const items = unpaid
        .filter(
          (item) =>
            item.campaignId === campaign.id &&
            stageFor(item.status) === section.id
        )
        .map((membership) => {
          const creator = data.creators.find(
            (item) => item.id === membership.creatorId
          )
          return {
            membership,
            creatorName: creator?.display_name ?? "Creator",
            city: creator?.city ?? "",
          }
        })
      return items.length
        ? [
            {
              campaign,
              items,
              totalPaise: items.reduce(
                (sum, item) => sum + item.membership.agreedPayPaise,
                0
              ),
            },
          ]
        : []
    })
    return {
      ...section,
      groups,
      count: groups.reduce((sum, group) => sum + group.items.length, 0),
      totalPaise: groups.reduce((sum, group) => sum + group.totalPaise, 0),
    }
  })
}
