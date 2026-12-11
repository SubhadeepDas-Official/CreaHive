"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { glassPanel, ghostButton, limeButton } from "@/components/shared/glass"
import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { Tabs } from "@/components/shared/tabs"
import { DEMO_TOAST, myCampaignTabs } from "@/features/creator/constants"
import { useDemoToast } from "@/features/creator/components/demo-toast"
import type { MyCampaign } from "@/features/creator/types"

/** The creator's own campaigns, split by status. */

export function MyCampaignsScreen({ campaigns }: { campaigns: MyCampaign[] }) {
  const toast = useDemoToast()
  const [tab, setTab] = useState<string>(myCampaignTabs[0].id)
  const tabs = myCampaignTabs.map((item) => ({
    id: item.id,
    label: item.label,
    count: campaigns.filter((campaign) => item.statuses.includes(campaign.status)).length,
  }))
  const visible = useMemo(() => {
    const current = myCampaignTabs.find((item) => item.id === tab) ?? myCampaignTabs[0]
    return campaigns.filter((campaign) => current.statuses.includes(campaign.status))
  }, [campaigns, tab])

  return (
    <div className="grid gap-4">
      <PageHeader title="My Campaigns" subtitle="Invites, applications, and work in progress." />
      <Tabs label="My campaigns" tabs={tabs} value={tab} onChange={setTab} />
      {visible.length === 0 ? (
        <EmptyState title="Nothing in this tab" body="When a campaign reaches this stage, it will show up here." />
      ) : (
        <ul className="grid gap-3">
          {visible.map((campaign) => (
            <li key={campaign.id} className={`grid gap-3 p-4 ${glassPanel}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link href={campaign.href} className="text-base font-semibold hover:text-hive-lime">
                    {campaign.title}
                  </Link>
                  <p className="text-sm text-white/65">
                    {campaign.brandName} · {campaign.payLabel}
                  </p>
                </div>
                <StatusBadge label={campaign.statusLabel} tone={campaign.tone} />
              </div>
              {campaign.status === "invited" ? (
                <div className="flex gap-2">
                  <button type="button" className={limeButton} onClick={() => toast(DEMO_TOAST)}>
                    Accept
                  </button>
                  <button type="button" className={ghostButton} onClick={() => toast(DEMO_TOAST)}>
                    Decline
                  </button>
                </div>
              ) : null}
              {campaign.status === "applied" ? (
                <button type="button" className={ghostButton} onClick={() => toast(DEMO_TOAST)}>
                  Withdraw
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
