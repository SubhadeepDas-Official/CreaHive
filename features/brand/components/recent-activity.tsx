"use client"

/** Each activity keeps its campaign, description and date together in one card. */
import { dashboardPreview } from "@/config/dashboard-preview"
import { DashboardViewAll } from "@/components/shared/dashboard-view-all"
import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { glassPanel } from "@/components/shared/glass"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { formatKolkataDate } from "@/lib/format"
import { routes } from "@/config/routes"
import type { BrandData } from "@/features/brand/types"

export function BrandRecentActivity({ data }: { data: BrandData }) {
  const { href } = useBrandUI()
  return (
    <section
      aria-labelledby="brand-recent-activity-heading"
      className={`flex min-w-0 flex-col gap-3 p-4 ${glassPanel}`}
    >
      <h2 id="brand-recent-activity-heading" className="text-lg font-semibold">
        Recent activity
      </h2>
      {data.notifications.length ? (
        <ol className="grid content-start gap-3">
          {data.notifications
            .slice(0, dashboardPreview.activity)
            .map((note) => {
              const campaign = data.campaigns.find(
                (item) => item.id === note.campaignId
              )
              return (
                <li key={note.id} className="min-w-0">
                  <Link
                    href={href(note.href || routes.brandCampaign(note.campaignId))}
                    prefetch={true}
                    className={`grid gap-2 p-4 focus-visible:outline-2 focus-visible:outline-hive-lime ${glassPanel}`}
                  >
                    <span className="text-sm font-semibold">{note.title}</span>
                    {campaign && (
                      <span className="text-sm text-hive-lime">
                        {campaign.title}
                      </span>
                    )}
                    <span className="text-sm text-white/70">{note.body}</span>
                    <time dateTime={note.at} className="text-xs text-white/60">
                      {formatKolkataDate(note.at)} IST
                    </time>
                  </Link>
                </li>
              )
            })}
        </ol>
      ) : (
        <EmptyState
          title="No recent activity"
          body="Updates from your campaigns will appear here."
        />
      )}
      <DashboardViewAll
        href={href(routes.brandNotifications)}
        label="View all activity"
      />
    </section>
  )
}
