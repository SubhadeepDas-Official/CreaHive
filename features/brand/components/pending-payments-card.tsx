"use client"

/** The approved payout total stays distinct from review and delivery commitments. */
import { useState } from "react"
import { DashboardViewAll } from "@/components/shared/dashboard-view-all"
import { dashboardPreview } from "@/config/dashboard-preview"
import { Tabs } from "@/components/shared/tabs"
import { glassPanel } from "@/components/shared/glass"
import { PendingCampaignGroup } from "@/features/brand/components/pending-campaign-group"
import { brandPendingPayments } from "@/features/brand/pending-payments"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { formatPaise } from "@/lib/money"
import { routes } from "@/config/routes"
import type { BrandData } from "@/features/brand/types"

export function PendingPaymentsCard({
  data,
  height,
}: {
  data: BrandData
  height?: number
}) {
  const [stage, setStage] = useState("ready")
  const { href } = useBrandUI()
  const sections = brandPendingPayments(data)
  const selected = sections.find((item) => item.id === stage) ?? sections[0]
  const approved = sections.find((item) => item.id === "ready")?.totalPaise ?? 0
  return (
    <section
      aria-labelledby="pending-payments-heading"
      className={`flex min-h-[414px] min-w-0 flex-col gap-3 p-4 ${glassPanel}`}
      style={{ minHeight: height }}
    >
      <header className="shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="pending-payments-heading" className="text-lg font-semibold">
            Pending payments
          </h2>
          <p
            className="text-2xl font-semibold text-hive-lime"
            aria-label="Approved pending payments"
          >
            {formatPaise(approved)}
          </p>
        </div>
        <p className="mt-1 text-xs text-white/65">
          Approved and unpaid creator payouts
        </p>
      </header>
      <div className="min-w-0 shrink-0">
        <Tabs
          label="Pending payment stages"
          tabs={sections.map((item) => ({
            id: item.id,
            label: item.label,
            count: item.count,
          }))}
          value={selected.id}
          onChange={setStage}
        />
      </div>
      <div className="shrink-0">
        <p
          className="flex flex-wrap justify-between gap-2 text-sm font-semibold"
          aria-live="polite"
        >
          <span>{selected.title}</span>
          <span>{formatPaise(selected.totalPaise)}</span>
        </p>
        <p className="mt-1 text-xs text-white/65">{selected.nextStep}</p>
      </div>
      <div
        className="flex-1 space-y-3"
        aria-label={`${selected.title} campaign breakdown`}
      >
        {selected.groups.length ? (
          selected.groups
            .slice(0, dashboardPreview.paymentCampaigns)
            .map((group) => (
              <PendingCampaignGroup
                key={group.campaign.id}
                group={group}
                stage={selected.id}
                paymentsEnabled={data.paymentsEnabled}
              />
            ))
        ) : (
          <p className="rounded-2xl border border-white/15 bg-white/5 p-4 text-sm text-white/65">
            No payments in this stage. Creator payouts will appear here as work
            progresses.
          </p>
        )}
      </div>
      <DashboardViewAll
        href={href(routes.brandPayments)}
        label="View all payments"
      />
    </section>
  )
}
