"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { routes } from "@/config/routes"
import { completeCreatorOnboarding } from "@/features/onboarding/actions"
import { CreatorAboutStep } from "@/features/onboarding/components/creator-about-step"
import { CreatorContentStep } from "@/features/onboarding/components/creator-content-step"
import { CreatorRatesStep } from "@/features/onboarding/components/creator-rates-step"
import { OnboardingShell } from "@/features/onboarding/components/onboarding-shell"
import {
  emptyCreatorDraft,
  errorsForStep,
  stepForErrors,
  type CreatorDraft,
} from "@/features/onboarding/creator-draft"

const steps = [
  {
    title: "About you",
    description: "Tell brands the name, city, and languages they will see on your profile.",
  },
  {
    title: "Your content",
    description: "Pick what you make and add your Instagram, Facebook, Twitter, YouTube, and LinkedIn links.",
  },
  {
    title: "Rates and reach",
    description: "Set a starting price in rupees. Your Instagram username stays private.",
  },
]

/** The 3-step creator form. Each Next click checks only the current step. */

export function CreatorOnboardingForm() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<CreatorDraft>(emptyCreatorDraft)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState("")
  const [photoBusy, setPhotoBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const current = steps[step] ?? steps[0]

  function change(patch: Partial<CreatorDraft>) {
    setDraft((currentDraft) => ({ ...currentDraft, ...patch }))
    if (!patch.photo_url) return
    setErrors((current) => {
      if (!current.photo_url) return current
      const next = { ...current }
      delete next.photo_url
      return next
    })
  }

  async function next() {
    if (photoBusy || saving) return
    let stepErrors: Record<string, string>
    try {
      stepErrors = errorsForStep(step, draft)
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
    const result = await completeCreatorOnboarding(draft)
    setSaving(false)
    if (!result.ok) {
      const fieldErrors = result.fieldErrors ?? {}
      setErrors(fieldErrors)
      if (Object.keys(fieldErrors).length > 0) setStep(stepForErrors(fieldErrors))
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
        busy={photoBusy || saving}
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
          <CreatorAboutStep draft={draft} errors={errors} onChange={change} onPhotoBusy={setPhotoBusy} />
        ) : null}
        {step === 1 ? <CreatorContentStep draft={draft} errors={errors} onChange={change} /> : null}
        {step === 2 ? <CreatorRatesStep draft={draft} errors={errors} onChange={change} /> : null}
      </OnboardingShell>
    </div>
  )
}
