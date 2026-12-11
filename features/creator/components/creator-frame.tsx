/** Wraps every creator screen with the login check and the shell. */

import { redirect } from "next/navigation"
import { routes } from "@/config/routes"
import { CreatorShell } from "@/features/creator/components/creator-shell"
import { getCreatorShell } from "@/features/creator/queries"
import { onboardingCopy } from "@/features/onboarding/constants"
import { getOnboardingView } from "@/features/onboarding/queries"

export async function CreatorFrame({
  logout,
  children,
}: {
  logout: () => Promise<void>
  children: React.ReactNode
}) {
  const view = await getOnboardingView()
  if (view.status === "signed_out") redirect(routes.getStarted)
  if (view.status === "creator" || view.status === "brand") redirect(routes.onboarding)
  if (view.status === "done" && view.role === "brand") redirect(routes.brand)
  if (view.status === "done" && view.role === "admin") redirect(routes.signedIn)
  if (view.status !== "done") {
    return <main className="grid min-h-dvh place-items-center p-6 text-center text-sm text-white">{onboardingCopy.notReady}</main>
  }
  const shell = await getCreatorShell()
  return (
    <CreatorShell shell={shell} logout={logout}>
      {children}
    </CreatorShell>
  )
}
