/** Only metrics recorded by the platform appear here; no social engagement is implied. */
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { SimpleBarChart } from "@/components/shared/simple-bar-chart"
import { EmptyState } from "@/components/shared/empty-state"
import { glassPanel } from "@/components/shared/glass"
import { CampaignPerformanceTable } from "@/features/brand/components/campaign-performance-table"
import { brandAnalytics } from "@/features/brand/analytics"
import { formatPaise } from "@/lib/money"
import type { BrandData } from "@/features/brand/types"

export function BrandAnalyticsScreen({ data }: { data: BrandData }) {
  const metrics = brandAnalytics(data)
  return (
    <div className="grid gap-5">
      <PageHeader
        title="Analytics"
        subtitle="Your spend, creator partnerships, and content delivery."
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total spend"
          value={formatPaise(metrics.total)}
          hint={data.paymentsEnabled ? "Funded budgets including fees" : "Agreed creator pay"}
          tone="lime"
        />
        <StatCard label="Creators hired" value={String(metrics.hired)} />
        <StatCard label="Videos delivered" value={String(metrics.delivered)} />
        <StatCard
          label="Approval rate"
          value={`${metrics.approvalRate}%`}
          hint="Approved / delivered videos"
        />
        <StatCard
          label="Average turnaround"
          value={`${metrics.turnaround} days`}
        />
        <StatCard
          label="Average cost per video"
          value={formatPaise(metrics.costPerVideo)}
        />
      </div>
      {data.campaigns.length ? (
        <section className={`p-5 ${glassPanel}`}>
          <SimpleBarChart title="Spend over time" items={metrics.spend} />
        </section>
      ) : (
        <EmptyState
          title="No analytics yet"
          body="Your campaign activity will build this report."
        />
      )}
      <h2 className="text-lg font-semibold">Past campaigns</h2>
      <CampaignPerformanceTable data={data} pastOnly />
    </div>
  )
}
