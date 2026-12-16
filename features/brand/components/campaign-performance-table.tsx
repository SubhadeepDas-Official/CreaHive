"use client"

/** Platform-owned campaign totals are reused in Payments and Analytics. */
import Link from "next/link"
import { glassPanel } from "@/components/shared/glass"
import { EmptyState } from "@/components/shared/empty-state"
import { campaignFunding } from "@/lib/platform-fees"
import { formatPaise } from "@/lib/money"
import { holdingSpots } from "@/features/brand/presentation"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { routes } from "@/config/routes"
import type { BrandData } from "@/features/brand/types"

export function CampaignPerformanceTable({
  data,
  pastOnly = false,
}: {
  data: BrandData
  pastOnly?: boolean
}) {
  const { href } = useBrandUI()
  const campaigns = data.campaigns.filter(
    (item) =>
      !pastOnly || ["closed", "completed", "cancelled"].includes(item.status)
  )
  if (!campaigns.length)
    return (
      <EmptyState
        title="No campaign history yet"
        body="Campaign totals will appear after you start working with creators."
      />
    )
  return (
    <div className={`overflow-x-auto ${glassPanel}`}>
      <table className="w-full min-w-[650px] text-left text-sm">
        <caption className="sr-only">
          Campaign spend and delivery breakdown
        </caption>
        <thead>
          <tr>
            {[
              "Campaign",
              "Spend",
              "Creators hired",
              "Videos delivered",
              "Completion",
            ].map((label) => (
              <th key={label} className="p-4">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {campaigns.map((campaign) => {
            const members = holdingSpots(
              data.memberships.filter((item) => item.campaignId === campaign.id)
            )
            const approved = members.filter((item) =>
              ["approved", "paid"].includes(item.status)
            ).length
            return (
              <tr key={campaign.id} className="border-t border-white/15">
                <td className="p-4">
                  <Link
                    href={href(routes.brandCampaign(campaign.id))}
                    prefetch={true}
                    className="font-medium text-hive-lime"
                  >
                    {campaign.title}
                  </Link>
                </td>
                <td className="p-4">
                  {formatPaise(
                    data.paymentsEnabled
                      ? campaign.funded_at
                        ? campaignFunding(campaign.pay_per_creator_paise, campaign.spots_total).totalDue
                        : 0
                      : members.reduce((sum, item) => sum + item.agreedPayPaise, 0)
                  )}
                </td>
                <td className="p-4">{members.length}</td>
                <td className="p-4">
                  {members.filter((item) => item.submittedAt).length}
                </td>
                <td className="p-4">
                  {Math.round((approved / campaign.spots_total) * 100)}%
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
