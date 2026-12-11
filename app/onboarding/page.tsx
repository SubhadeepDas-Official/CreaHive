import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { routes } from "@/config/routes"
import { BrandOnboardingForm } from "@/features/onboarding/components/brand-onboarding-form"
import { CreatorOnboardingForm } from "@/features/onboarding/components/creator-onboarding-form"
import { OnboardingFrame } from "@/features/onboarding/components/onboarding-frame"
import { onboardingCard } from "@/features/onboarding/components/onboarding-styles"
import { onboardingCopy } from "@/features/onboarding/constants"
import { getOnboardingView } from "@/features/onboarding/queries"

/** Logged-in onboarding. Creators and brands each see their own form. */

export const metadata: Metadata = { title: "Onboarding" }

export default async function OnboardingPage() {
  const view = await getOnboardingView()
  if (view.status === "signed_out") redirect(routes.getStarted)
  if (view.status === "done") redirect(routes.signedIn)

  return (
    <OnboardingFrame>
      {view.status === "creator" ? <CreatorOnboardingForm /> : null}
      {view.status === "brand" ? <BrandOnboardingForm /> : null}
      {view.status === "error" ? <p className={onboardingCard}>{onboardingCopy.notReady}</p> : null}
    </OnboardingFrame>
  )
}
