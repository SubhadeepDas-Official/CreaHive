/** Reuses the existing login and onboarding checks for either dashboard role. */

import { redirect } from "next/navigation"
import { routes } from "@/config/routes"
import { UnreadProvider } from "@/features/chat/components/unread-provider"
import { NotificationUnreadProvider } from "@/features/notifications/components/unread-provider"
import { DashboardShell } from "@/components/layout/dashboard-shell"
import { getDashboardShell } from "@/features/creator/queries"
import { onboardingCopy } from "@/features/onboarding/constants"
import { getOnboardingView } from "@/features/onboarding/queries"
import { getBrandShell } from "@/features/brand/queries"
import { initials } from "@/lib/profile-labels"
import type { DashboardRole } from "@/types/dashboard"

export async function DashboardFrame({
  logout,
  children,
  role = "creator",
}: {
  logout: () => Promise<void>
  children: React.ReactNode | ((accountId: string) => React.ReactNode)
  role?: DashboardRole
}) {
  const view = await getOnboardingView()
  if (view.status === "signed_out") redirect(routes.getStarted)
  if (view.status === "creator" || view.status === "brand")
    redirect(routes.onboarding)
  if (view.status !== "done") {
    return (
      <main className="grid min-h-dvh place-items-center p-6 text-center text-sm text-white">
        {onboardingCopy.notReady}
      </main>
    )
  }
  if (view.role !== role)
    redirect(
      view.role === "creator"
        ? routes.creator
        : view.role === "brand"
          ? routes.brand
          : routes.signedIn
    )
  const shell =
    role === "brand" ? await getBrandShell() : await getDashboardShell()
  return (
    <UnreadProvider key={view.userId} enabled userId={view.userId} initial={shell.messageUnread}>
      <NotificationUnreadProvider userId={view.userId} initial={shell.notificationUnread}>
        <DashboardShell shell={role === "brand" && view.profileName ? { ...shell, name: view.profileName, initials: initials(view.profileName) } : shell} logout={logout} role={role}>
          {typeof children === "function" ? children(view.userId) : children}
        </DashboardShell>
      </NotificationUnreadProvider>
    </UnreadProvider>
  )
}
