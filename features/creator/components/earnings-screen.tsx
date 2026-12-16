"use client"

import { useMemo, useState } from "react"
import { paymentsOffMessage } from "@/config/payments"
import { reportDateRanges } from "@/config/reporting"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterBar } from "@/components/shared/filter-bar"
import { glassField, glassPanel } from "@/components/shared/glass"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { PayoutForm } from "@/features/creator/components/payout-form"
import { filterEarnings } from "@/features/creator/filter"
import type { EarningsPage } from "@/features/creator/types"

/** Agreed pay while payments are off. Platform fee totals stay available when payments are on. */

export function EarningsScreen({ earnings }: { earnings: EarningsPage }) {
  const [status, setStatus] = useState("any")
  const [range, setRange] = useState("any")
  const rows = useMemo(() => filterEarnings(earnings.rows, status, range), [earnings.rows, status, range])
  const paymentsOn = earnings.paymentsEnabled

  return (
    <div className="grid gap-4">
      <PageHeader
        title="Earnings"
        subtitle={paymentsOn ? "Amounts are after the 15% platform fee on the summary cards." : paymentsOffMessage}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        {paymentsOn ? (
          <>
            <StatCard label="Pending" value={earnings.pendingLabel} hint="Approved, not paid yet" />
            <StatCard label="Paid this month" value={earnings.monthLabel} tone="lime" />
            <StatCard label="Lifetime" value={earnings.lifetimeLabel} hint="All paid rows" tone="ink" />
          </>
        ) : (
          <>
            <StatCard label="Agreed pay" value={earnings.agreedLabel} />
            <StatCard label="Confirmed" value={earnings.lifetimeLabel} tone="lime" />
            <StatCard label="Still open" value={earnings.pendingLabel} />
          </>
        )}
      </div>
      <FilterBar label="Earning filters">
        <select className={glassField} aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="any">Any status</option>
          <option value="pending">{paymentsOn ? "Pending" : "Still open"}</option>
          <option value="paid">{paymentsOn ? "Paid" : "Confirmed"}</option>
        </select>
        <select className={glassField} aria-label="Date" value={range} onChange={(event) => setRange(event.target.value)}>
          {reportDateRanges.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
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
                <th className="px-4 py-3 font-medium">{paymentsOn ? "Gross" : "Agreed pay"}</th>
                {paymentsOn ? <th className="px-4 py-3 font-medium">Platform fee</th> : null}
                {paymentsOn ? <th className="px-4 py-3 font-medium">Net</th> : null}
                <th className="px-4 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-white/15">
                  <td className="px-4 py-3">{row.title}</td>
                  <td className="px-4 py-3">
                    <StatusBadge label={earningStatus(row.status === "paid", paymentsOn)} tone={row.status === "paid" ? "lime" : "amber"} />
                  </td>
                  <td className={paymentsOn ? "px-4 py-3" : "px-4 py-3 font-semibold text-hive-lime"}>{row.grossLabel}</td>
                  {paymentsOn ? <td className="px-4 py-3">{row.feeLabel}</td> : null}
                  {paymentsOn ? <td className="px-4 py-3 font-semibold text-hive-lime">{row.netLabel}</td> : null}
                  <td className="px-4 py-3">{row.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {paymentsOn ? (
        <section className={`grid gap-3 p-4 ${glassPanel}`}>
          <h2 className="text-lg font-semibold">Payout details</h2>
          <p className="text-sm text-white/70">UPI or bank. This form is checked, then discarded.</p>
          <PayoutForm />
        </section>
      ) : null}
    </div>
  )
}

function earningStatus(paid: boolean, paymentsOn: boolean) {
  if (paymentsOn) return paid ? "Paid" : "Pending"
  return paid ? "Confirmed" : "Agreed"
}
