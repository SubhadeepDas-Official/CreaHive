"use client"

import { useMemo, useState } from "react"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterBar } from "@/components/shared/filter-bar"
import { glassField, glassPanel } from "@/components/shared/glass"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { PayoutForm } from "@/features/creator/components/payout-form"
import { filterEarnings } from "@/features/creator/filter"
import type { EarningsPage } from "@/features/creator/types"

/** Pending, paid, and a payout form that is not saved. */

export function EarningsScreen({ earnings }: { earnings: EarningsPage }) {
  const [status, setStatus] = useState("any")
  const [range, setRange] = useState("any")
  const rows = useMemo(() => filterEarnings(earnings.rows, status, range), [earnings.rows, status, range])

  return (
    <div className="grid gap-4">
      <PageHeader title="Earnings" subtitle="Amounts are after the 15% platform fee on the summary cards." />
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Pending" value={earnings.pendingLabel} hint="Approved, not paid yet" />
        <StatCard label="Paid this month" value={earnings.monthLabel} tone="lime" />
        <StatCard label="Lifetime" value={earnings.lifetimeLabel} hint="All paid rows" tone="ink" />
      </div>
      <FilterBar label="Earning filters">
        <select className={glassField} aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="any">Any status</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
        </select>
        <select className={glassField} aria-label="Date" value={range} onChange={(event) => setRange(event.target.value)}>
          <option value="any">Any date</option>
          <option value="30">Last 30 days</option>
          <option value="older">Older than 30 days</option>
        </select>
      </FilterBar>
      {rows.length === 0 ? (
        <EmptyState title="No payments in this filter" body="Try another status or date." />
      ) : (
        <div className={`overflow-x-auto ${glassPanel}`}>
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs uppercase text-white/55">
              <tr>
                <th className="px-4 py-3 font-medium">Campaign</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Gross</th>
                <th className="px-4 py-3 font-medium">Platform fee</th>
                <th className="px-4 py-3 font-medium">Net</th>
                <th className="px-4 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-white/15">
                  <td className="px-4 py-3">{row.title}</td>
                  <td className="px-4 py-3">
                    <StatusBadge label={row.status === "paid" ? "Paid" : "Pending"} tone={row.status === "paid" ? "lime" : "amber"} />
                  </td>
                  <td className="px-4 py-3">{row.grossLabel}</td>
                  <td className="px-4 py-3">{row.feeLabel}</td>
                  <td className="px-4 py-3 font-semibold text-hive-lime">{row.netLabel}</td>
                  <td className="px-4 py-3">{row.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <section className={`grid gap-3 p-4 ${glassPanel}`}>
        <h2 className="text-lg font-semibold">Payout details</h2>
        <p className="text-sm text-white/70">UPI or bank. This form is checked, then discarded.</p>
        <PayoutForm />
      </section>
    </div>
  )
}
