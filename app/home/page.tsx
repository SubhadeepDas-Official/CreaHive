import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { routes } from "@/config/routes"
import { glassPanel, limeButton } from "@/components/shared/glass"
import { logoutAction } from "@/features/auth/actions"
import { onboardingCopy } from "@/features/onboarding/constants"
import { getOnboardingView } from "@/features/onboarding/queries"

/** Sends a finished creator or brand to their home. Admins see a short note. */

export const metadata: Metadata = { title: "Home" }

export default async function SignedInHomePage() {
  const view = await getOnboardingView()
  if (view.status === "signed_out") redirect(routes.getStarted)
  if (view.status === "creator" || view.status === "brand") redirect(routes.onboarding)
  if (view.status === "error") {
    return <main className="grid min-h-dvh place-items-center p-6 text-center text-sm">{onboardingCopy.notReady}</main>
  }
  if (view.role === "creator") redirect(routes.creator)
  if (view.role === "brand") redirect(routes.brand)

  return (
    <main className="grid min-h-dvh place-items-center bg-cover bg-center p-6 text-white" style={{ backgroundImage: "url(/marketing/auth-bg.jpg)" }}>
      <section className={`grid max-w-md gap-4 p-6 text-center ${glassPanel}`}>
        <h1 className="text-2xl font-semibold">Admin home</h1>
        <p className="text-sm text-white/75">Admin tools are not on this screen yet.</p>
        <form action={logoutAction}>
          <button type="submit" className={limeButton}>
            Log out
          </button>
        </form>
      </section>
    </main>
  )
}
