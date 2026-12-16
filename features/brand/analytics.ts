/** Analytics are derived exclusively from funded budgets and platform delivery records. */
import { formatKolkataMonth, toKolkataInput } from "@/lib/format"
import { formatPaise } from "@/lib/money"
import { brandTotals, holdingSpots } from "@/features/brand/presentation"
import type { BrandData } from "@/features/brand/types"

export function brandAnalytics(data: BrandData) {
  const members = holdingSpots(data.memberships),
    delivered = members.filter((item) => item.submittedAt)
  const approved = delivered.filter((item) =>
    ["approved", "paid"].includes(item.status)
  )
  const total = brandTotals(data).funding
  const turnaround = delivered.flatMap((item) =>
    item.deliveredDays === null ? [] : [item.deliveredDays]
  )
  const [year, month] = toKolkataInput(data.now)
    .slice(0, 7)
    .split("-")
    .map(Number)
  const spend = Array.from({ length: 6 }, (_, index) => {
    const label = formatKolkataMonth(
      new Date(Date.UTC(year, month - 6 + index, 15)).toISOString()
    )
    const value = data.transactions
      .filter(
        (item) =>
          item.kind === "funding" && formatKolkataMonth(item.at) === label
      )
      .reduce((sum, item) => sum + item.grossPaise, 0)
    return { label, value, display: formatPaise(value) }
  })
  return {
    total,
    hired: new Set(members.map((item) => item.creatorId)).size,
    delivered: delivered.length,
    approvalRate: delivered.length
      ? Math.round((approved.length / delivered.length) * 100)
      : 0,
    turnaround: turnaround.length
      ? (
          turnaround.reduce((sum, value) => sum + value, 0) / turnaround.length
        ).toFixed(1)
      : "0",
    costPerVideo: delivered.length ? Math.round(total / delivered.length) : 0,
    spend,
  }
}
