/** Creator home: what needs attention, totals, and a few matching campaigns. */

import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { glassPanel } from "@/components/shared/glass"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { routes } from "@/config/routes"
import { EarningsCharts } from "@/features/creator/components/earnings-charts"
import type { CreatorHome, ExploreCampaign } from "@/features/creator/types"

export function HomeScreen({ home }: { home: CreatorHome }) {
  return (
    <div className="grid gap-4">
      <PageHeader title={`Hello, ${home.name}`} subtitle={`${home.city} · ${home.followersLabel} followers`} />
      <section className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <article className={`flex flex-col justify-between gap-4 p-5 ${glassPanel}`}>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-hive-lime">Your profile</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">{home.name}</h2>
            <p className="mt-1 text-sm text-white/70">{home.city}</p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {home.nicheLabels.map((label) => (
              <li key={label} className="rounded-full bg-hive-lime px-3 py-1 text-xs font-semibold text-zinc-950">
                {label}
              </li>
            ))}
          </ul>
          <Link href={routes.creatorProfile} className="text-sm font-semibold text-hive-lime">
            View profile
          </Link>
        </article>
        <div className="grid grid-cols-2 gap-3">
          {home.stats.map((stat) => (
            <StatCard key={stat.label} label={stat.label} value={stat.value} hint={stat.hint} tone={stat.tone} />
          ))}
        </div>
      </section>
      <EarningsCharts years={home.earningYears} monthPayouts={home.monthPayouts} nowYear={home.nowYear} nowMonth={home.nowMonth} />
      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">Action needed</h2>
        {home.actions.length === 0 ? (
          <EmptyState title="You are caught up" body="Invites and revision requests will show up here." />
        ) : (
          <div className="grid max-w-3xl grid-cols-2 gap-3 lg:grid-cols-3">
            {home.actions.map((action) => (
              <Link key={action.id} href={action.href} className={`flex flex-col items-start gap-3 p-4 ${glassPanel}`}>
                <StatusBadge label={action.statusLabel} tone={action.tone} />
                <span>
                  <span className="block text-sm font-semibold">{action.title}</span>
                  <span className="mt-1 block text-sm text-white/70">{action.detail}</span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
      <section className="grid items-stretch gap-3 lg:grid-cols-2">
        <article className={`flex h-full min-w-0 flex-col gap-3 p-4 ${glassPanel}`}>
          <h2 className="text-lg font-semibold">Recommended</h2>
          {home.recommended.length === 0 ? (
            <EmptyState title="No matches right now" body="Check Explore for every live campaign." />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {home.recommended.map((campaign) => (
                <RecommendationCard key={campaign.id} campaign={campaign} />
              ))}
            </div>
          )}
        </article>
        <section className={`grid h-full content-start gap-3 p-4 ${glassPanel}`}>
          <h2 className="text-lg font-semibold">Recent activity</h2>
          <ol className="grid gap-2">
            {home.activity.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/5 px-3 py-2">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{item.title}</span>
                  <span className="text-xs text-white/55">{item.when}</span>
                </span>
                <span className="shrink-0">
                  <StatusBadge label={item.statusLabel} tone={item.tone} />
                </span>
              </li>
            ))}
          </ol>
        </section>
      </section>
    </div>
  )
}

function RecommendationCard({ campaign }: { campaign: ExploreCampaign }) {
  return (
    <Link href={campaign.href} className="grid content-start gap-1 rounded-2xl border border-white/15 bg-white/5 px-3 py-2">
      <span className="text-xs text-white/70">{campaign.brandName}</span>
      <span className="text-sm font-semibold">{campaign.title}</span>
      <span className="text-sm font-semibold text-hive-lime">{campaign.payLabel}</span>
      <span className="text-xs text-white/55">
        {campaign.spotsLabel} · Apply by {campaign.deadlineLabel}
      </span>
    </Link>
  )
}
