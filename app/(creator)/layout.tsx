/** Creator pages and brand profiles retain one authenticated shell during navigation. */

import { logoutAction } from "@/features/auth/actions"
import { DashboardFrame } from "@/features/dashboard/components/dashboard-frame"
import { Suspense } from "react"
import { DashboardShellSkeleton, RouteShellSkeleton } from "@/features/creator/components/shell-skeleton"
import { DashboardThemeSurface, dashboardOffWhite } from "@/components/layout/dashboard-theme-surface"

export default function CreatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardThemeSurface backdrop={dashboardOffWhite}>
      <Suspense fallback={
        <Suspense fallback={<DashboardShellSkeleton screen="home" />}>
          <RouteShellSkeleton />
        </Suspense>
      }>
        <DashboardFrame logout={logoutAction}>{children}</DashboardFrame>
      </Suspense>
    </DashboardThemeSurface>
  )
}
