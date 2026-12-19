/** Preview is unavailable in production and never fetches a session or changes a role. */
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { DashboardThemeSurface, dashboardOffWhite } from "@/components/layout/dashboard-theme-surface"
import {
  BrandShellSkeleton,
  BrandRouteSkeleton,
} from "@/features/brand/components/shell-skeleton"
import { BrandPreviewShell } from "@/features/brand/components/preview-shell"
import { getBrandDashboard, getBrandShell } from "@/features/brand/queries"

export const metadata = {
  title: "Brand UI preview",
  robots: { index: false, follow: false },
}
export default function BrandPreviewLayout({
  children,
}: {
  children: React.ReactNode
}) {
  if (process.env.NODE_ENV !== "development") notFound()
  return (
    <DashboardThemeSurface backdrop={dashboardOffWhite}>
      <Suspense
        fallback={
          <Suspense fallback={<BrandShellSkeleton />}>
            <BrandRouteSkeleton shell />
          </Suspense>
        }
      >
        <PreviewFrame>{children}</PreviewFrame>
      </Suspense>
    </DashboardThemeSurface>
  )
}
async function PreviewFrame({ children }: { children: React.ReactNode }) {
  const [data, shell] = await Promise.all([
    getBrandDashboard(false, true),
    getBrandShell(true),
  ])
  return (
    <BrandPreviewShell shell={shell} saved={data.shortlist}>
      {children}
    </BrandPreviewShell>
  )
}
