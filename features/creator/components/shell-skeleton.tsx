"use client"

import { ShellSkeletonFrame } from "@/components/layout/shell-skeleton-frame"

/** Auth fallback matches the shell's sidebar, topbar, bottom tabs, and current route. */
import { usePathname } from "next/navigation"

import { CreatorPageSkeleton, type SkeletonScreen } from "@/features/creator/components/page-skeleton"

function screenForPath(path: string): SkeletonScreen {
  if (path.startsWith("/brands/")) return "brand"
  if (path.startsWith("/creator/explore/campaigns/")) return "detail"
  if (path.startsWith("/creator/campaigns/")) return "workspace"
  const section = path.split("/")[2]
  switch (section) {
    case "explore": case "campaigns": case "messages": case "earnings":
    case "profile": case "notifications": case "settings": return section
    default: return "home"
  }
}

/** The same shell geometry is used for every route, including hard reloads away from Home. */
export function DashboardShellSkeleton({ screen }: { screen: SkeletonScreen }) {
  return <ShellSkeletonFrame><CreatorPageSkeleton screen={screen} /></ShellSkeletonFrame>
}

/** Reads only the route; authentication and data access remain in DashboardFrame. */
export function RouteShellSkeleton() {
  const path = usePathname()
  return (
    <ShellSkeletonFrame
      role="creator"
      campaignExpanded={path.startsWith("/creator/campaigns")}
    >
      <CreatorPageSkeleton screen={screenForPath(path)} />
    </ShellSkeletonFrame>
  )
}
