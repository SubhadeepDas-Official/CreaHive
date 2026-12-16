"use client"

/** Applicants are filtered locally and checked with the existing eligibility helper. */
import { useState } from "react"
import { ApplicantCard } from "@/components/shared/applicant-card"
import { FilterBar } from "@/components/shared/filter-bar"
import { FilterSelect } from "@/components/shared/filter-select"
import { TextInput } from "@/components/shared/text-input"
import { EmptyState } from "@/components/shared/empty-state"
import { decideApplication } from "@/features/campaigns/actions"
import { useSavedAction } from "@/features/brand/components/use-saved-action"
import { nicheOptions } from "@/config/profile-options"
import { eligibilityReason } from "@/lib/campaign-eligibility"
import { creatorProfile } from "@/features/brand/presentation"
import type { BrandData } from "@/features/brand/types"
import type { CampaignRecord } from "@/features/campaigns/types"

export function CampaignApplicants({
  data,
  campaign,
}: {
  data: BrandData
  campaign: CampaignRecord
}) {
  const [followers, setFollowers] = useState(""),
    [niche, setNiche] = useState("any"),
    { run } = useSavedAction()
  const applicants = data.memberships
    .filter(
      (item) => item.campaignId === campaign.id && item.status === "applied"
    )
    .flatMap((item) => {
      const creator = data.creators.find(
        (person) => person.id === item.creatorId
      )
      return creator &&
        creator.instagram_followers >= Number(followers) &&
        (niche === "any" || creator.niches.includes(niche))
        ? [{ creator, item }]
        : []
    })
  return (
    <div className="grid gap-4">
      <FilterBar label="Applicant filters">
        <TextInput
          label="Minimum followers"
          type="number"
          min={0}
          value={followers}
          onChange={(event) => setFollowers(event.target.value)}
        />
        <FilterSelect
          label="Niche"
          value={niche}
          onChange={setNiche}
          options={nicheOptions}
        />
      </FilterBar>
      {applicants.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {applicants.map(({ creator, item }) => (
            <ApplicantCard
              key={item.id}
              profile={creatorProfile(creator, false)}
              note={item.note}
              portfolio={creator.portfolio_links}
              eligibility={eligibilityReason(campaign, creator)}
              full={campaign.spots_held >= campaign.spots_total}
              onAccept={() => void run(() => decideApplication(campaign.id, creator.id, "accept"))}
              onDecline={() => void run(() => decideApplication(campaign.id, creator.id, "decline"))}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No applicants in this filter"
          body="Try another filter. New applications will appear here."
        />
      )}
    </div>
  )
}
