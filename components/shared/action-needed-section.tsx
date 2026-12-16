/** Dashboard actions are a six-item preview, never a nested scrolling surface. */
import type { ReactNode } from "react"
import { glassPanel } from "@/components/shared/glass"
import { DashboardViewAll } from "@/components/shared/dashboard-view-all"

export function ActionNeededSection({
  children,
  empty,
  boxed = false,
  href,
}: {
  children: ReactNode
  empty: ReactNode
  boxed?: boolean
  href: string
}) {
  return (
    <section
      aria-label="Action needed"
      className={`flex min-w-0 flex-col gap-3 ${boxed ? `p-4 ${glassPanel}` : ""}`}
    >
      <h2 className="text-lg font-semibold">Action needed</h2>
      {children ? (
        <div
          className="grid grid-cols-1 content-start gap-3 sm:grid-cols-2"
          aria-label="Actions needing attention"
        >
          {children}
        </div>
      ) : (
        empty
      )}
      <DashboardViewAll href={href} label="View all campaign tasks" />
    </section>
  )
}
