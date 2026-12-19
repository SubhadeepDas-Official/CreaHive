"use client"

/** Show campaign details and the funding actions available for its status. */
import { useState } from "react"
import Link from "next/link"
import { FundingSummary } from "@/components/shared/funding-summary"
import { StatCard } from "@/components/shared/stat-card"
import { Dialog } from "@/components/shared/dialog"
import { glassField, glassPanel, limeButton } from "@/components/shared/glass"
import { publishCampaign, requestFunding } from "@/features/campaigns/actions"
import { useSavedAction } from "@/features/brand/components/use-saved-action"
import { routes } from "@/config/routes"
import { campaignFunding } from "@/lib/platform-fees"
import { requirementLines, usageLabel } from "@/lib/profile-labels"
import { formatPaise } from "@/lib/money"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import type { CampaignRecord } from "@/features/campaigns/types"
import type { BrandMembership } from "@/features/brand/types"

export function CampaignOverview({
  campaign,
  memberships,
  readOnly = false,
  campaignView,
  paymentsEnabled = false,
}: {
  campaign: CampaignRecord
  memberships: BrandMembership[]
  readOnly?: boolean
  campaignView?: string
  paymentsEnabled?: boolean
}) {
  const { href } = useBrandUI()
  const { pending, run } = useSavedAction()
  const [funding, setFunding] = useState(false)
  const [utr, setUtr] = useState("")
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Spots filled"
          value={`${campaign.spots_held}/${campaign.spots_total}`}
        />
        <StatCard
          label="Applicants waiting"
          value={String(
            memberships.filter((item) => item.status === "applied").length
          )}
        />
        <StatCard
          label="Pay per creator"
          value={formatPaise(campaign.pay_per_creator_paise)}
          tone="lime"
        />
      </div>
      {!readOnly && campaign.status === "draft" && (
        <div className="flex flex-wrap gap-2">
          <Link
            prefetch={true}
            href={href(routes.brandCampaignEdit(campaign.id, campaignView))}
            className={limeButton}
          >
            Edit draft
          </Link>
          <button
            type="button"
            disabled={pending}
            onClick={() => void run(() => publishCampaign(campaign.id))}
            className={limeButton}
          >
            Publish
          </button>
        </div>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className={`grid min-w-0 gap-4 overflow-hidden p-5 ${glassPanel}`}>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold">Brief</h2>
            <p className="mt-2 [overflow-wrap:anywhere] whitespace-pre-line text-sm leading-6 text-white/80">
              {campaign.brief}
            </p>
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold">Deliverables</h3>
            <p className="mt-2 [overflow-wrap:anywhere] whitespace-pre-line text-sm leading-6 text-white/80">
              {campaign.deliverables}
            </p>
          </div>
          {campaign.dos_and_donts && (
            <div className="min-w-0">
              <h3 className="font-semibold">Do&apos;s and don&apos;ts</h3>
              <p className="mt-2 [overflow-wrap:anywhere] whitespace-pre-line text-sm leading-6 text-white/80">
                {campaign.dos_and_donts}
              </p>
            </div>
          )}
          <p className="min-w-0 [overflow-wrap:anywhere] text-sm text-white/65">
            Usage rights · {usageLabel(campaign.usage_rights)}
          </p>
        </section>
        <section className={`grid min-w-0 gap-3 overflow-hidden p-5 ${glassPanel}`}>
          <h2 className="text-lg font-semibold">Requirements and rules</h2>
          <ul className="grid min-w-0 gap-2 text-sm text-white/75">
            {requirementLines(campaign).map((line) => (
              <li key={line} className="min-w-0 [overflow-wrap:anywhere]">{line}</li>
            ))}
          </ul>
        </section>
      </div>
      {paymentsEnabled && campaign.status === "awaiting_funding" && (
        <>
          <FundingSummary
            funds={campaignFunding(
              campaign.pay_per_creator_paise,
              campaign.spots_total
            )}
          />
          {!readOnly && (
            <>
            <button
              type="button"
              className={`${limeButton} justify-self-start`}
              onClick={() => setFunding(true)}
            >
              Send payment reference
            </button>
            <Dialog open={funding} title="Payment reference" onClose={() => setFunding(false)}>
              <form
                className="grid gap-3"
                onSubmit={(event) => {
                  event.preventDefault()
                  void run(() => requestFunding(campaign.id, utr)).then((saved) => {
                    if (saved) setFunding(false)
                  })
                }}
              >
                <p className="text-sm text-white/75">
                  Pay the total above by UPI, then enter the reference. The campaign goes live after Creahive confirms the payment. It does not go live from this form alone.
                </p>
                <input value={utr} onChange={(event) => setUtr(event.target.value)} aria-label="Payment reference" placeholder="Payment reference" className={glassField} />
                <button type="submit" className={limeButton} disabled={pending}>Save reference</button>
              </form>
            </Dialog>
            </>
          )}
        </>
      )}
    </div>
  )
}
