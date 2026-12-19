/** Auth pages share the landing hero backdrop: grid, spots, pluses, and small marks. */

import { DashboardThemeSurface } from "@/components/layout/dashboard-theme-surface"
import { AuthDecor } from "@/features/auth/components/auth-decor"

export default function GetStartedLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardThemeSurface>
      <div className="relative min-h-dvh">
        <AuthDecor />
        <div className="relative z-10">{children}</div>
      </div>
    </DashboardThemeSurface>
  )
}
