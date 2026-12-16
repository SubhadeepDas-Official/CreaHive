/** The agreed pay remains fixed; commission is not deducted in the brand funding demo. */
import { glassPanel } from "@/components/shared/glass"
import { StatCard } from "@/components/shared/stat-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { EmptyState } from "@/components/shared/empty-state"
import {
  brandStatusLabel,
  brandTone,
  holdingSpots,
} from "@/features/brand/presentation"
import { formatPaise } from "@/lib/money"
import { MarkPaidControl } from "@/features/brand/components/mark-paid-control"
import type { BrandData } from "@/features/brand/types"

export function CampaignPayments({
  data,
  campaignId,
}: {
  data: BrandData
  campaignId: string
}) {
  const members = holdingSpots(
    data.memberships.filter((item) => item.campaignId === campaignId)
  )
  if (!members.length)
    return (
      <EmptyState
        title="No agreed payouts yet"
        body="Accept a creator to agree the campaign's fixed pay."
      />
    )
  const agreed = members.reduce((sum, item) => sum + item.agreedPayPaise, 0),
    paid = members
      .filter((item) => item.status === "paid")
      .reduce((sum, item) => sum + item.agreedPayPaise, 0)
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Agreed creator payouts" value={formatPaise(agreed)} />
        <StatCard label="Paid out" value={formatPaise(paid)} tone="lime" />
        <StatCard label="Not yet paid" value={formatPaise(agreed - paid)} />
      </div>
      <div className={`overflow-x-auto ${glassPanel}`}>
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead>
            <tr>
              <th className="p-4">Creator</th>
              <th className="p-4">Agreed pay</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {members.map((item) => (
              <tr key={item.id} className="border-t border-white/15">
                <td className="p-4">
                  {
                    data.creators.find(
                      (creator) => creator.id === item.creatorId
                    )?.display_name
                  }
                </td>
                <td className="p-4">{formatPaise(item.agreedPayPaise)}</td>
                <td className="p-4">
                  <StatusBadge
                    label={brandStatusLabel(item.status)}
                    tone={brandTone(item.status)}
                  />
                  {!data.paymentsEnabled && item.status === "approved" ? (
                    <div className="mt-3">
                      <MarkPaidControl campaignId={campaignId} creatorId={item.creatorId} marked={Boolean(item.paymentMarkedAt)} />
                    </div>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
