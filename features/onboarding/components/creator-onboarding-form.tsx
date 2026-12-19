"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { routes } from "@/config/routes"
import { completeCreatorOnboarding } from "@/features/onboarding/actions"
import { CreatorAboutStep } from "@/features/onboarding/components/creator-about-step"
import { CreatorContentStep } from "@/features/onboarding/components/creator-content-step"
import { CreatorRatesStep } from "@/features/onboarding/components/creator-rates-step"
import { OnboardingShell } from "@/components/shared/onboarding-shell"
import {
  emptyCreatorDraft,
  errorsForStep,
  stepForErrors,
  type CreatorDraft,
} from "@/features/onboarding/creator-draft"

const stepColors = ["onboarding-step-pink", "onboarding-step-orange", "onboarding-step-sky"]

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
  const [missing, setMissing] = useState<Record<string, string>>({})
  const [photoBusy, setPhotoBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const current = steps[step] ?? steps[0]

  function change(patch: Partial<CreatorDraft>) {
    setDraft((currentDraft) => ({ ...currentDraft, ...patch }))
  }

  async function next() {
    if (photoBusy || saving) return
    let stepErrors: Record<string, string>
    try {
      stepErrors = errorsForStep(step, draft)
    } catch {
      return
    }
    if (Object.keys(stepErrors).length > 0) {
      setMissing(stepErrors)
      return
    }
    setMissing({})
    if (step < steps.length - 1) {
      setStep(step + 1)
      return
    }
    setSaving(true)
    const result = await completeCreatorOnboarding(draft)
    setSaving(false)
    if (!result.ok) {
      const fieldErrors = result.fieldErrors ?? {}
      if (Object.keys(fieldErrors).length > 0) {
        setMissing(fieldErrors)
        setStep(stepForErrors(fieldErrors))
      }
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
        className={stepColors[step] ?? ""}
        busy={photoBusy || saving}
        onBack={() => {
          setMissing({})
          setStep((value) => Math.max(0, value - 1))
        }}
        onNext={() => {
          void next()
        }}
      >
        {step === 0 ? (
          <CreatorAboutStep draft={draft} missing={missing} onChange={change} onPhotoBusy={setPhotoBusy} />
        ) : null}
        {step === 1 ? <CreatorContentStep draft={draft} missing={missing} onChange={change} /> : null}
        {step === 2 ? <CreatorRatesStep draft={draft} missing={missing} onChange={change} /> : null}
      </OnboardingShell>
    </div>
  )
}
