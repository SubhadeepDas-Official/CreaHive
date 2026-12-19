/** Brand role checks are shared with creator routing; only this layout selects brand navigation. */
import { Suspense } from "react"
import { logoutAction } from "@/features/auth/actions"
import { DashboardFrame } from "@/features/dashboard/components/dashboard-frame"
import { DashboardThemeSurface, dashboardOffWhite } from "@/components/layout/dashboard-theme-surface"
import {
  BrandShellSkeleton,
  BrandRouteSkeleton,
} from "@/features/brand/components/shell-skeleton"
import { BrandUIProvider } from "@/features/brand/components/brand-ui-provider"
import { getBrandDashboard } from "@/features/brand/queries"

export default function BrandLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <DashboardThemeSurface backdrop={dashboardOffWhite}>
      <Suspense
        fallback={
          <Suspense fallback={<BrandShellSkeleton />}>
            <BrandRouteSkeleton shell />
          </Suspense>
        }
      >
        <BrandFrame>{children}</BrandFrame>
      </Suspense>
    </DashboardThemeSurface>
  )
}
async function BrandFrame({ children }: { children: React.ReactNode }) {
  const data = await getBrandDashboard()
  return (
    <DashboardFrame role="brand" logout={logoutAction}>
      {(accountId) => <BrandUIProvider initialSaved={data.shortlist} storageScope={accountId}>{children}</BrandUIProvider>}
    </DashboardFrame>
  )
}
