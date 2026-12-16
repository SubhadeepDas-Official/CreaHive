"use client"

/** Applicant actions use fixed campaign pay; discovery pricing is intentionally omitted. */
import { CreatorCard } from "@/components/shared/creator-card"
import { ghostButton, limeButton } from "@/components/shared/glass"

export function ApplicantCard({
  profile,
  note,
  portfolio,
  eligibility,
  full,
  onAccept,
  onDecline,
}: {
  profile: React.ComponentProps<typeof CreatorCard>["profile"]
  note: string
  portfolio: string[]
  eligibility: string | null
  full: boolean
  onAccept: () => void
  onDecline: () => void
}) {
  const applicantProfile = {
    ...profile,
    price: undefined,
    turnaround: undefined,
  }
  return (
    <CreatorCard
      profile={applicantProfile}
      footer={
        <div className="grid gap-2">
          <p className="text-xs text-white/65">
            {full
              ? "All campaign spots are filled."
              : "Campaign pay is fixed for every accepted creator."}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={limeButton}
              disabled={full || !!eligibility}
              onClick={onAccept}
            >
              Accept
            </button>
            <button type="button" className={ghostButton} onClick={onDecline}>
              Decline
            </button>
          </div>
        </div>
      }
    >
      <p className="text-sm text-white/80">{note}</p>
      <p
        className={`text-xs ${eligibility ? "text-rose-200" : "text-hive-lime"}`}
      >
        {eligibility ??
          "Eligible: follower, niche, and language requirements match."}
      </p>
      <div className="flex flex-wrap gap-3">
        {portfolio.map((url, index) => (
          <a
            key={`${url}-${index}`}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-hive-lime underline"
          >
            Portfolio {index + 1}
          </a>
        ))}
      </div>
    </CreatorCard>
  )
}
