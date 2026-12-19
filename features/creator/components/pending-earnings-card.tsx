import { dashboardPreview } from "@/config/dashboard-preview"
import { routes } from "@/config/routes"
import { DashboardViewAll } from "@/components/shared/dashboard-view-all"
/** Pending payout total with a short preview of campaign earnings. */

import { glassPanel } from "@/components/shared/glass"
import type { CreatorHome } from "@/features/creator/types"

/** Displays the same net amounts used to calculate the total. */
export function PendingEarningsCard({
  earnings,
  paymentsEnabled,
}: {
  earnings: CreatorHome["pendingEarnings"]
  paymentsEnabled: boolean
}) {
  return (
    <section
      aria-labelledby="pending-earnings-heading"
      className={`neo-mist flex min-w-0 flex-col p-4 ${glassPanel}`}
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="pending-earnings-heading" className="text-sm font-medium">
            {paymentsEnabled ? "Pending earnings" : "Agreed pay"}
          </h2>
          {paymentsEnabled ? <p className="mt-1 text-xs text-white/60">After the platform fee</p> : null}
        </div>
        <p className="text-2xl font-semibold tracking-tight text-hive-lime">
          {earnings.totalLabel}
        </p>
      </div>
      {earnings.campaigns.length === 0 ? (
        <p className="text-sm text-white/70">{paymentsEnabled ? "No pending earnings yet." : "No agreed pay yet."}</p>
      ) : (
        <ul
          aria-label="Pending earnings by campaign"
          className="space-y-2 rounded-xl"
        >
          {earnings.campaigns
            .slice(0, dashboardPreview.earnings)
            .map((campaign) => (
              <li
                key={campaign.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2"
              >
                <div className="min-w-0 flex-1 basis-40 break-words">
                  <p className="text-sm font-semibold">{campaign.title}</p>
                  <p className="mt-0.5 text-xs text-white/60">
                    {campaign.brandName}
                  </p>
                </div>
                <p className="text-sm font-semibold text-hive-lime">
                  {campaign.amountLabel}
                </p>
              </li>
            ))}
        </ul>
      )}
      <DashboardViewAll
        href={routes.creatorEarnings}
        label={paymentsEnabled ? "View all pending earnings" : "View agreed pay"}
      />
    </section>
  )
}
