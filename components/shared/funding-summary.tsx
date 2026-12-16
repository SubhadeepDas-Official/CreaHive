/** Funding arithmetic is supplied by the one platform-fee helper. */
import { glassPanel } from "@/components/shared/glass"
import { formatPaise } from "@/lib/money"

export function FundingSummary({
  funds,
}: {
  funds: { creatorPayouts: number; platformFee: number; totalDue: number }
}) {
  return (
    <section className={`grid gap-3 p-5 ${glassPanel}`}>
      <h2 className="text-lg font-semibold">Funding summary</h2>
      <dl className="grid gap-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt>Creator payouts</dt>
          <dd>{formatPaise(funds.creatorPayouts)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Platform fee</dt>
          <dd>{formatPaise(funds.platformFee)}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-white/20 pt-3 text-lg font-semibold">
          <dt>Total due</dt>
          <dd className="text-hive-lime">{formatPaise(funds.totalDue)}</dd>
        </div>
      </dl>
    </section>
  )
}
