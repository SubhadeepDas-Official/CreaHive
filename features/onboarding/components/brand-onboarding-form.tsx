"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { routes } from "@/config/routes"
import { completeBrandOnboarding } from "@/features/onboarding/actions"
import { BrandAboutStep } from "@/features/onboarding/components/brand-about-step"
import { BrandNeedsStep } from "@/features/onboarding/components/brand-needs-step"
import { OnboardingShell } from "@/features/onboarding/components/onboarding-shell"
import {
  emptyBrandDraft,
  errorsForBrandStep,
  stepForBrandErrors,
  type BrandDraft,
} from "@/features/onboarding/brand-draft"

const steps = [
  {
    title: "About your brand",
    description: "Add the name and logo creators will see. Your website or Instagram link stays private.",
  },
  {
    title: "What you need",
    description: "Choose the videos you want, then add the brand stage and where it is based. Tick the box only if you can mail the product to the creator.",
  },
]

/** The 2-step brand form. Each Next click checks only the current step. */

export function BrandOnboardingForm() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<BrandDraft>(emptyBrandDraft)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState("")
  const [logoBusy, setLogoBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const current = steps[step] ?? steps[0]

  function change(patch: Partial<BrandDraft>) {
    setDraft((currentDraft) => ({ ...currentDraft, ...patch }))
    if (!patch.logo_url) return
    setErrors((currentErrors) => {
      if (!currentErrors.logo_url) return currentErrors
      const next = { ...currentErrors }
      delete next.logo_url
      return next
    })
  }

  async function next() {
    if (logoBusy || saving) return
    let stepErrors: Record<string, string>
    try {
      stepErrors = errorsForBrandStep(step, draft)
    } catch {
      setFormError("Check the fields and press Next again.")
      return
    }
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors)
      setFormError("Fix the fields marked in red, then press Next.")
      return
    }
    setErrors({})
    setFormError("")
    if (step < steps.length - 1) {
      setStep(step + 1)
      return
    }
    setSaving(true)
    const result = await completeBrandOnboarding(draft)
    setSaving(false)
    if (!result.ok) {
      const fieldErrors = result.fieldErrors ?? {}
      setErrors(fieldErrors)
      if (Object.keys(fieldErrors).length > 0) setStep(stepForBrandErrors(fieldErrors))
      setFormError(result.message)
      return
    }
    router.push(routes.signedIn)
    router.refresh()
  }

  return (
    <div className="flex w-full max-w-[560px] justify-center">
      <OnboardingShell
        step={step}
        total={steps.length}
        title={current.title}
        description={current.description}
        busy={logoBusy || saving}
        notice={formError}
        onBack={() => {
          setErrors({})
          setFormError("")
          setStep((value) => Math.max(0, value - 1))
        }}
        onNext={() => {
          void next()
        }}
      >
        {step === 0 ? (
          <BrandAboutStep draft={draft} errors={errors} onChange={change} onLogoBusy={setLogoBusy} />
        ) : null}
        {step === 1 ? <BrandNeedsStep draft={draft} errors={errors} onChange={change} /> : null}
      </OnboardingShell>
    </div>
  )
}
