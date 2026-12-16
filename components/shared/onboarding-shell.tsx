"use client"

import type { ReactNode } from "react"
import { RippleButton } from "@/components/shared/ripple-button"
import { onboardingCard } from "@/components/shared/form-styles"

/** Multi-step card: progress, Back, and Next. The form checks the step before Next runs. */

export function OnboardingShell({
  step,
  total,
  title,
  description,
  busy,
  notice,
  onBack,
  onNext,
  children,
  submitLabel = "Finish",
  className = "",
}: {
  step: number
  total: number
  title: string
  description: string
  busy: boolean
  /** One line above the buttons, so a warning never sits on top of a field. */
  notice?: string
  onBack: () => void
  onNext: () => void
  children: ReactNode
  submitLabel?: string
  className?: string
}) {
  const progress = ((step + 1) / total) * 100
  const isLast = step === total - 1

  return (
    <form
      className={`${onboardingCard} h-[90dvh] overflow-hidden ${className}`}
      onSubmit={(event) => {
        event.preventDefault()
        onNext()
      }}
    >
      <div className="shrink-0">
        <p className="text-xs text-white/70">
          Step {step + 1}/{total}
        </p>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/25">
          <div className="h-full rounded-full bg-hive-lime transition-[width]" style={{ width: `${progress}%` }} />
        </div>
        <h1 className="mt-2 text-xl font-semibold leading-tight tracking-tight">{title}</h1>
        <p className="mt-0.5 text-xs leading-4 text-white/70">{description}</p>
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
      <div className="mt-4 shrink-0">
        {notice ? (
          <p className="mb-2 text-xs leading-4 text-red-200" role="alert">
            {notice}
          </p>
        ) : null}
        <div className="flex justify-end gap-2">
          <RippleButton
            type="button"
            disabled={step === 0 || busy}
            onClick={onBack}
            className="h-9 rounded-full bg-white/20 px-4 text-sm font-medium text-white disabled:opacity-40"
          >
            Back
          </RippleButton>
          <RippleButton
            type="submit"
            disabled={busy}
            className="h-9 rounded-full bg-hive-lime px-5 text-sm font-semibold text-zinc-950 disabled:opacity-60"
          >
            {busy ? "Please wait..." : isLast ? submitLabel : "Next"}
          </RippleButton>
        </div>
      </div>
    </form>
  )
}
