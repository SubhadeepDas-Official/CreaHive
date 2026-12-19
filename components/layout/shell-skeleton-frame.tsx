/** Shared loading geometry follows the same role navigation as the loaded shell. */
import {
  dashboardNavigation,
  brandCampaignNavigation,
  creatorCampaignNavigation,
} from "@/config/dashboard-navigation"
import { glassPanel } from "@/components/shared/glass"
import { Bone } from "@/components/shared/skeleton-parts"
import type { DashboardRole } from "@/types/dashboard"

export function ShellSkeletonFrame({
  role = "creator",
  children,
  campaignExpanded = false,
}: {
  role?: DashboardRole
  children: React.ReactNode
  campaignExpanded?: boolean
}) {
  return (
    <div
      className="relative isolate min-h-dvh bg-white text-zinc-950"
      style={{ backgroundColor: "var(--creator-backdrop, #fff)" }}
    >
      <div className="flex min-h-dvh w-full lg:gap-8 lg:py-4 lg:pr-5 lg:pl-5">
        <aside
          aria-hidden="true"
          className={`sticky top-4 hidden h-[calc(100dvh-2rem)] w-60 shrink-0 flex-col justify-between p-4 lg:flex ${glassPanel}`}
        >
          <div>
            <div className="mb-6 flex items-center gap-2 px-1">
              <Bone className="size-7 shrink-0" />
              <Bone className="h-7 w-28" />
            </div>
            <div className="grid gap-1">
              {dashboardNavigation[role].map((item) => (
                <div key={item.href}>
                  <div className="flex items-center gap-3 rounded-2xl px-3 py-2.5">
                    <Bone className="size-[18px] shrink-0" />
                    <Bone className="h-5 w-28" />
                  </div>
                  {item.icon === "campaigns" && campaignExpanded && (
                      <div className="ml-5 grid gap-3 border-l-[2.5px] border-black py-2 pl-3">
                        {role === "brand" && <Bone className="h-5 w-40" />}
                        {(role === "brand"
                          ? brandCampaignNavigation
                          : creatorCampaignNavigation
                        ).map((view) => (
                          <Bone key={view.id} className="h-5 w-36" />
                        ))}
                      </div>
                    )}
                </div>
              ))}
            </div>
          </div>
          <div className="mx-1.5 mb-1 flex items-center gap-3 rounded-xl border-[2.5px] border-black bg-[#fff36a] px-3 py-2 shadow-[3px_3px_0_#111]">
            <Bone className="size-9 shrink-0 rounded-lg border-[2.5px] border-black bg-white" />
            <div className="grid gap-1">
              <Bone className="h-5 w-24" />
              <Bone className="h-4 w-14" />
            </div>
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
          <div
            aria-hidden="true"
            className="creator-topbar sticky top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 backdrop-blur-xl"
          >
            <Bone className="h-6 w-20 lg:h-5 lg:w-16" />
            <div className="flex items-center gap-2">
              <Bone className="size-11 shrink-0 rounded-xl" />
              <Bone className="size-11 shrink-0 rounded-xl" />
            </div>
          </div>
          <div className="flex-1 px-4 py-4 lg:px-0">{children}</div>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="creator-tabbar fixed inset-x-0 bottom-0 z-20 flex justify-around border-t px-1 py-1 backdrop-blur-xl lg:hidden"
      >
        {dashboardNavigation[role].map((item) => (
          <div
            key={item.href}
            className="flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-2"
          >
            <Bone className="size-[18px] shrink-0" />
            <Bone className="h-2.5 w-9" />
          </div>
        ))}
      </div>
    </div>
  )
}
