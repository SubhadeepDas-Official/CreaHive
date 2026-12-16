"use client"

/** Transactions and billing are UI-only; filters do not make server requests. */
import { useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { FilterBar } from "@/components/shared/filter-bar"
import { FilterSelect } from "@/components/shared/filter-select"
import { TransactionsTable } from "@/features/brand/components/transactions-table"
import { CampaignPerformanceTable } from "@/features/brand/components/campaign-performance-table"
import { BillingForm } from "@/features/brand/components/billing-form"
import { brandStatusLabel, brandTotals } from "@/features/brand/presentation"
import { paymentsOffMessage } from "@/config/payments"
import { formatPaise } from "@/lib/money"
import { inRange } from "@/lib/date-range"
import { reportDateRanges } from "@/config/reporting"
import type { BrandData } from "@/features/brand/types"

export function BrandPaymentsScreen({ data }: { data: BrandData }) {
  const [campaign, setCampaign] = useState("any"),
    [status, setStatus] = useState("any"),
    [range, setRange] = useState("any")
  const totals = brandTotals(data)
  const rows = data.transactions
    .filter(
      (item) =>
        (campaign === "any" || item.campaignId === campaign) &&
        (status === "any" || item.status === status) &&
        inRange(item.at, range, Date.parse(data.now))
    )
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
  const statuses = [
    ...new Set(data.transactions.map((item) => item.status)),
  ].map((id) => ({ id, label: brandStatusLabel(id) }))
  if (!data.paymentsEnabled) {
    return (
      <div className="grid gap-5">
        <PageHeader title="Payments" subtitle={paymentsOffMessage} />
      </div>
    )
  }
  return (
    <div className="grid gap-5">
      <PageHeader
        title="Payments"
        subtitle="Campaign funding, fixed creator payouts, and billing."
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total funded"
          value={formatPaise(totals.funding)}
          tone="lime"
        />
        <StatCard
          label="Paid out to creators"
          value={formatPaise(totals.paid)}
        />
        <StatCard label="Pending approval" value={formatPaise(totals.review)} />
        <StatCard
          label="Awaiting funding"
          value={formatPaise(totals.awaiting)}
        />
      </div>
      <FilterBar label="Transaction filters">
        <FilterSelect
          label="Campaign"
          value={campaign}
          onChange={setCampaign}
          options={data.campaigns.map((item) => ({
            id: item.id,
            label: item.title,
          }))}
        />
        <FilterSelect
          label="Status"
          value={status}
          onChange={setStatus}
          options={statuses}
        />
        <FilterSelect
          label="Date"
          value={range}
          onChange={setRange}
          options={reportDateRanges}
          any={false}
        />
      </FilterBar>
      <TransactionsTable data={data} rows={rows} />
      <h2 className="text-lg font-semibold">Per-campaign breakdown</h2>
      <CampaignPerformanceTable data={data} />
      <BillingForm company={data.brand.brand_name} />
    </div>
  )
}
