/** A compact campaign preview; the full list lives on the campaigns screen. */
import type { ReactNode } from "react"
import { glassPanel } from "@/components/shared/glass"
import { DashboardViewAll } from "@/components/shared/dashboard-view-all"

export function ActiveCampaignsPanel({
  count,
  children,
  empty,
  numbered = false,
  href,
  className = "",
}: {
  count: number
  children: ReactNode
  empty: ReactNode
  numbered?: boolean
  href: string
  className?: string
}) {
  const List = numbered ? "ol" : "ul"
  return (
    <section
      aria-labelledby="active-campaigns-heading"
      className={`flex min-w-0 flex-col gap-3 p-5 ${glassPanel} ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="active-campaigns-heading" className="text-lg font-semibold">
          Active campaigns
        </h2>
        <span
          className="rounded-full bg-hive-lime px-3 py-1 text-sm font-semibold text-zinc-950"
          aria-label={`${count} active campaigns`}
        >
          {count}
        </span>
      </div>
      {count === 0 ? (
        empty
      ) : (
        <List
          aria-label="Active campaigns"
          className={`space-y-3 rounded-xl ${numbered ? "list-decimal" : "list-none"}`}
        >
          {children}
        </List>
      )}
      <DashboardViewAll href={href} label="View all active campaigns" />
    </section>
  )
}
