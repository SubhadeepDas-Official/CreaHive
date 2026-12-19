/** Creator and brand onboarding share the auth backdrop. The neon wordmark line stays on login only. */

import { DashboardThemeSurface } from "@/components/layout/dashboard-theme-surface"
import { AuthDecor } from "@/features/auth/components/auth-decor"

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardThemeSurface>
      <div className="relative min-h-dvh">
        <AuthDecor />
        <div className="relative z-10">{children}</div>
      </div>
    </DashboardThemeSurface>
  )
}
