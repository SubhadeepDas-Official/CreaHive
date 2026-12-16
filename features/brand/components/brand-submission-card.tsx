"use client"

/** Full review controls are kept inside the campaign workspace. */
import { SubmissionReviewCard } from "@/components/shared/submission-review-card"
import { deliveryUrl, reviewDelivery } from "@/features/campaigns/actions"
import { MarkPaidControl } from "@/features/brand/components/mark-paid-control"
import { useSavedAction } from "@/features/brand/components/use-saved-action"
import { brandStatusLabel, brandTone } from "@/features/brand/presentation"
import type { BrandData, BrandMembership } from "@/features/brand/types"
import type { CampaignRecord } from "@/features/campaigns/types"

export function BrandSubmissionCard({
  data,
  campaign,
  membership,
}: {
  data: BrandData
  campaign: CampaignRecord
  membership: BrandMembership
}) {
  const { run } = useSavedAction()
  const creator = data.creators.find(
    (person) => person.id === membership.creatorId
  )
  if (!creator) return null
  return (
    <SubmissionReviewCard
      name={creator.display_name}
      photo={creator.photo}
      location={creator.city}
      statusLabel={brandStatusLabel(membership.status)}
      tone={brandTone(membership.status)}
      roundsUsed={membership.revisionsUsed}
      roundsAllowed={campaign.revision_rounds}
      reviewDeadline={membership.reviewDeadline}
      now={data.now}
      canReview={membership.status === "submitted"}
      mediaNote={membership.deliveryPath ? "Video submitted." : "Waiting for the creator to upload content"}
      onApprove={() => void run(() => reviewDelivery(campaign.id, membership.creatorId, "approve"))}
      onRevision={(feedback) => void run(() => reviewDelivery(campaign.id, membership.creatorId, "revision", feedback))}
    >
      {membership.deliveryNote ? <p className="text-sm text-white/80">{membership.deliveryNote}</p> : null}
      {membership.deliveryPath ? (
        <button
          type="button"
          className="text-left text-sm text-hive-lime underline"
          onClick={() => {
            void deliveryUrl(campaign.id, membership.creatorId).then((result) => {
              if (result.ok && "url" in result && result.url) window.open(result.url, "_blank", "noopener,noreferrer")
              else void run(async () => result)
            })
          }}
        >
          Watch video
        </button>
      ) : null}
      {!data.paymentsEnabled && membership.status === "approved" ? (
        <MarkPaidControl campaignId={campaign.id} creatorId={membership.creatorId} marked={Boolean(membership.paymentMarkedAt)} />
      ) : null}
    </SubmissionReviewCard>
  )
}
