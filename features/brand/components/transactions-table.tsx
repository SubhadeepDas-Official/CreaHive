"use client"

/** Monetary columns distinguish brand funding fees from fixed creator payouts. */
import { StatusBadge } from "@/components/shared/status-badge"
import { glassPanel, ghostButton } from "@/components/shared/glass"
import { EmptyState } from "@/components/shared/empty-state"
import { formatKolkataDate } from "@/lib/format"
import { formatPaise } from "@/lib/money"
import { brandStatusLabel, brandTone } from "@/features/brand/presentation"
import type { BrandData, BrandTransaction } from "@/features/brand/types"

export function TransactionsTable({
  data,
  rows,
}: {
  data: BrandData
  rows: BrandTransaction[]
}) {
  if (!rows.length)
    return (
      <EmptyState
        title="No transactions in this filter"
        body="Try another campaign, status, or date range."
      />
    )
  return (
    <div className={`overflow-x-auto ${glassPanel}`}>
      <table className="w-full min-w-[860px] text-left text-sm">
        <caption className="sr-only">
          Brand funding and creator payout transactions
        </caption>
        <thead>
          <tr>
            {[
              "Campaign / creator",
              "Type",
              "Status",
              "Gross",
              "Platform fee",
              "Net",
              "Date (IST)",
              "Invoice",
            ].map((label) => (
              <th key={label} className="p-3">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-white/15">
              <td className="p-3">
                <p className="font-medium">
                  {
                    data.campaigns.find((item) => item.id === row.campaignId)
                      ?.title
                  }
                </p>
                {row.creatorId && (
                  <p className="text-xs text-white/60">
                    {
                      data.creators.find((item) => item.id === row.creatorId)
                        ?.display_name
                    }
                  </p>
                )}
              </td>
              <td className="p-3">
                {row.kind === "funding" ? "Campaign funding" : "Creator payout"}
              </td>
              <td className="p-3">
                <StatusBadge
                  label={brandStatusLabel(row.status)}
                  tone={brandTone(row.status)}
                />
              </td>
              <td className="p-3">{formatPaise(row.grossPaise)}</td>
              <td className="p-3">{formatPaise(row.feePaise)}</td>
              <td className="p-3">{formatPaise(row.netPaise)}</td>
              <td className="p-3">{formatKolkataDate(row.at)}</td>
              <td className="p-3">
                <button
                  type="button"
                  className={ghostButton}
                  onClick={() => downloadReceipt(row, data.campaigns.find((item) => item.id === row.campaignId)?.title ?? "Campaign")}
                >
                  Download
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function downloadReceipt(row: BrandTransaction, title: string) {
  const lines = [
    "Creahive payment reference",
    `Campaign: ${title}`,
    `Type: ${row.kind === "funding" ? "Campaign funding" : "Creator payout"}`,
    `Amount due: ${formatPaise(row.grossPaise)}`,
    `Platform fee: ${formatPaise(row.feePaise)}`,
    `Creator budget: ${formatPaise(row.netPaise)}`,
    row.reference ? `Reference: ${row.reference}` : "",
    `Date: ${formatKolkataDate(row.at)} IST`,
    "This file is a payment reference. It is not a tax invoice.",
  ].filter(Boolean)
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain" }))
  const link = document.createElement("a")
  link.href = url
  link.download = `creahive-payment-${row.id}.txt`
  link.click()
  URL.revokeObjectURL(url)
}
