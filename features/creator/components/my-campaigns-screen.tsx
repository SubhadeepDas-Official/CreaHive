"use client"

/** Creator campaigns for the submenu selected in the sidebar. */

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { glassPanel, ghostButton, limeButton } from "@/components/shared/glass"
import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { usePageParam } from "@/components/layout/use-page-param"
import { creatorCampaignCounts, creatorCampaignView } from "@/features/creator/campaign-views"
import { exploreGrid } from "@/features/creator/constants"
import { campaignCreatorStatusLabels } from "@/features/campaigns/campaign-status"
import { changeMembership, mergeMyCampaigns } from "@/features/creator/membership-store"
import { creatorTone } from "@/features/creator/status-tone"
import { publishCreatorCampaignCounts } from "@/lib/creator-memberships"
import type { MyCampaign } from "@/features/creator/types"

const compactLime = `${limeButton} h-9 px-3 text-xs`
const compactGhost = `${ghostButton} h-9 px-3 text-xs`

/** One status group from the My Campaigns menu. */
export function MyCampaignsScreen({
  campaigns,
  initialTab,
}: {
  campaigns: MyCampaign[]
  initialTab: string
}) {
  const [patches, setPatches] = useState<Record<string, MyCampaign>>({})
  const [notice, setNotice] = useState("")
  const rows = useMemo(
    () => mergeMyCampaigns(campaigns).map((row) => patches[row.id] ?? row),
    [campaigns, patches],
  )
  const view = creatorCampaignView(usePageParam("tab") ?? initialTab)
  const visible = rows.filter((campaign) => view.statuses.includes(campaign.status))

  useEffect(() => {
    publishCreatorCampaignCounts(creatorCampaignCounts(rows.map((row) => row.status)))
  }, [rows])

  async function update(campaign: MyCampaign, next: "accepted" | "declined" | "withdrawn") {
    setNotice("")
    const result = await changeMembership({ card: campaign, next })
    if (!result.ok) {
      setNotice(result.message)
      return
    }
    const updated = {
      ...campaign,
      status: next,
      statusLabel: campaignCreatorStatusLabels[next],
      tone: creatorTone(next),
    }
    setPatches((current) => ({ ...current, [campaign.id]: updated }))
    setNotice(result.message)
  }

  return (
    <div className="grid gap-4">
      <PageHeader
        title={view.label}
        subtitle={`${visible.length} in ${view.label}`}
      />
      {notice ? (
        <p className="text-sm text-white/80" role="status">
          {notice}
        </p>
      ) : null}
      {visible.length === 0 ? (
        <EmptyState
          title="Nothing in this view"
          body="When a campaign reaches this stage, it will show up here."
        />
      ) : (
        <ul className={exploreGrid}>
          {visible.map((campaign) => (
            <CampaignBox
              key={campaign.id}
              campaign={campaign}
              onUpdate={(next) => update(campaign, next)}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function CampaignBox({
  campaign,
  onUpdate,
}: {
  campaign: MyCampaign
  onUpdate: (next: "accepted" | "declined" | "withdrawn") => Promise<void>
}) {
  const [pending, setPending] = useState(false)

  async function choose(next: "accepted" | "declined" | "withdrawn") {
    setPending(true)
    await onUpdate(next)
    setPending(false)
  }

  return (
    <li className={`grid content-start gap-2 p-3 ${glassPanel}`}>
      <div className="flex items-start justify-between gap-2">
        <Link href={campaign.href} prefetch={true} className="min-w-0 hover:text-hive-lime">
          <span className="block truncate text-sm font-semibold">{campaign.title}</span>
        </Link>
        <StatusBadge label={campaign.statusLabel} tone={campaign.tone} />
      </div>
      <p className="truncate text-xs text-white/65">{campaign.brandName}</p>
      <p className="text-xs font-semibold text-[#c6f135]">{campaign.payLabel}</p>
      <p className="text-xs text-white/60">Due {campaign.deadlineLabel}</p>
      {campaign.status === "invited" ? (
        <div className="mt-1 grid grid-cols-2 gap-2">
          <button type="button" className={compactLime} disabled={pending} onClick={() => choose("accepted")}>
            Accept
          </button>
          <button type="button" className={compactGhost} disabled={pending} onClick={() => choose("declined")}>
            Decline
          </button>
        </div>
      ) : null}
      {campaign.status === "applied" ? (
        <button type="button" className={`${compactGhost} mt-1`} disabled={pending} onClick={() => choose("withdrawn")}>
          Withdraw
        </button>
      ) : null}
    </li>
  )
}
