/** At most two paid campaigns; full payout records are on Earnings. */
import { dashboardPreview } from "@/config/dashboard-preview"
import { formatPaise } from "@/lib/money"
import type { CreatorHome } from "@/features/creator/types"

export function PayoutPreview({
  items,
  emptyLabel = "No payouts this month.",
}: {
  items: CreatorHome["monthPayouts"][number]["items"]
  emptyLabel?: string
}) {
  return (
    <section className="flex flex-col rounded-2xl border border-white/15 bg-white/5 p-3">
      <h3 className="shrink-0 text-xs font-semibold uppercase tracking-wide text-white/70">
        Campaigns for this month
      </h3>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-white/70">{emptyLabel}</p>
      ) : (
        <ol className="mt-2 list-decimal space-y-3 pl-5 marker:font-semibold marker:text-hive-lime">
          {items.slice(0, dashboardPreview.monthlyPayouts).map((item) => (
            <li key={`${item.brand}-${item.campaign}`} className="text-sm">
              <span className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">
                    {item.campaign}
                  </span>
                  <span className="block truncate text-xs text-white/70">
                    {item.brand}
                  </span>
                  <span className="block truncate text-xs text-white/55">
                    {item.detail}
                  </span>
                </span>
                <span className="shrink-0 font-semibold text-hive-lime">
                  {formatPaise(item.netPaise)}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
