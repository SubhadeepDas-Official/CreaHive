import { redirect } from "next/navigation"
import { AuthScreen } from "@/features/auth/components/auth-screen"
import { signOutCurrentUser } from "@/features/auth/service"
import { getOnboardingView, routeForOnboardingView } from "@/features/onboarding/queries"

/** Get Started opens the auth page. A signed-in user continues onboarding or home. */

export default async function GetStartedPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; notice?: string }>
}) {
  const params = await searchParams
  if (params.notice === "invalid" || params.notice === "no-account" || params.notice === "exists") {
    await signOutCurrentUser()
  }
  const view = await getOnboardingView()
  const resetting = params.mode === "reset" && view.status !== "signed_out"
  if (!resetting && view.status !== "signed_out" && view.status !== "error") {
    redirect(routeForOnboardingView(view))
  }
  const initialMode = resetting ? "reset" : "login"
  return (
    <AuthScreen
      initialMode={initialMode}
      accountExists={params.notice === "exists"}
      invalidCredentials={params.notice === "invalid"}
      noAccount={params.notice === "no-account"}
    />
  )
}
