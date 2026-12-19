import { dashboardPreview } from "@/config/dashboard-preview"
import { routes } from "@/config/routes"
import { DashboardViewAll } from "@/components/shared/dashboard-view-all"
/** Creator home: what needs attention, totals, and a few matching campaigns. */

import Link from "next/link"
import { ActionNeededSection } from "@/components/shared/action-needed-section"
import { EmptyState } from "@/components/shared/empty-state"
import { glassPanel } from "@/components/shared/glass"
import { PendingEarningsCard } from "@/features/creator/components/pending-earnings-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { DashboardGreeting } from "@/features/creator/components/dashboard-greeting"
import { ActiveCampaignsCard } from "@/features/creator/components/active-campaigns-card"
import { EarningsCharts } from "@/features/creator/components/earnings-charts"
import type { CreatorHome, ExploreCampaign } from "@/features/creator/types"

export function HomeScreen({ home }: { home: CreatorHome }) {
  return (
    <div className="grid gap-4">
      <DashboardGreeting name={home.name} />
      <section className="grid items-stretch gap-4 lg:grid-cols-2">
        <ActiveCampaignsCard campaigns={home.activeCampaigns} paymentsEnabled={home.paymentsEnabled} />
        <div className="grid min-w-0 content-start gap-3">
          <PendingEarningsCard earnings={home.pendingEarnings} paymentsEnabled={home.paymentsEnabled} />
          <ActionNeededSection
            href={`${routes.creatorCampaigns}?tab=attention`}
            empty={
              <EmptyState
                className="neo-blush"
                title="You are caught up"
                body="Invites and revision requests will show up here."
              />
            }
          >
            {home.actions.length
              ? home.actions
                  .slice(0, dashboardPreview.actions)
                  .map((action) => (
                    <Link
                      key={action.id}
                      href={action.href}
                      prefetch={true}
                      className={`flex min-w-0 flex-col items-start gap-3 p-4 ${glassPanel}`}
                    >
                      <StatusBadge
                        label={action.statusLabel}
                        tone={action.tone}
                      />
                      <span>
                        <span className="block text-sm font-semibold">
                          {action.title}
                        </span>
                        <span className="mt-1 block text-sm text-white/70">
                          {action.detail}
                        </span>
                      </span>
                    </Link>
                  ))
              : null}
          </ActionNeededSection>
        </div>
      </section>
      <EarningsCharts
        years={home.earningYears}
        monthPayouts={home.monthPayouts}
        nowYear={home.nowYear}
        nowMonth={home.nowMonth}
        paymentsEnabled={home.paymentsEnabled}
      />
      <section className="grid items-stretch gap-3 lg:grid-cols-2">
        <article
          className={`neo-butter flex h-full min-w-0 flex-col gap-3 p-4 ${glassPanel}`}
        >
          <h2 className="text-lg font-semibold">Recommended</h2>
          {home.recommended.length === 0 ? (
            <EmptyState
              title="No matches right now"
              body="Check Explore for every live campaign."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {home.recommended
                .slice(0, dashboardPreview.recommended)
                .map((campaign) => (
                  <RecommendationCard key={campaign.id} campaign={campaign} />
                ))}
            </div>
          )}
          <DashboardViewAll
            href={routes.creatorExplore}
            label="View all recommended campaigns"
          />
        </article>
        <section
          className={`neo-peach grid h-full content-start gap-3 p-4 ${glassPanel}`}
        >
          <h2 className="text-lg font-semibold">Recent activity</h2>
          <ol className="grid gap-2">
            {home.activity.slice(0, dashboardPreview.activity).map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/5 px-3 py-2"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">
                    {item.title}
                  </span>
                  <span className="text-xs text-white/55">{item.when}</span>
                </span>
                <span className="shrink-0">
                  <StatusBadge label={item.statusLabel} tone={item.tone} />
                </span>
              </li>
            ))}
          </ol>
          <DashboardViewAll
            href={routes.creatorNotifications}
            label="View all activity"
          />
        </section>
      </section>
    </div>
  )
}

function RecommendationCard({ campaign }: { campaign: ExploreCampaign }) {
  return (
    <Link
      href={campaign.href}
      prefetch={true}
      className="grid content-start gap-1 rounded-2xl border border-white/15 bg-white/5 px-3 py-2"
    >
      <span className="text-xs text-white/70">{campaign.brandName}</span>
      <span className="text-sm font-semibold">{campaign.title}</span>
      <span className="text-sm font-semibold text-hive-lime">
        {campaign.payLabel}
      </span>
      <span className="text-xs text-white/55">
        {campaign.spotsLabel} · Apply by {campaign.deadlineLabel}
      </span>
    </Link>
  )
}
