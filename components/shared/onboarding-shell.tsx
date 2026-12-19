"use client"

import type { ReactNode } from "react"
import { RippleButton } from "@/components/shared/ripple-button"
import { glassPanel } from "@/components/shared/glass"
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
  onCancel,
  onLaunch,
  children,
  submitLabel = "Finish",
  className = "",
  fill = false,
  tone,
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
  /** Leave the form without saving. */
  onCancel?: () => void
  /** Last step only. Saves, then publishes the campaign. */
  onLaunch?: () => void
  children: ReactNode
  submitLabel?: string
  className?: string
  /** Stretch to the space the page gives this form, instead of a fixed card height. */
  fill?: boolean
  /** Solid card color. An inline color wins over the default white sticker. */
  tone?: string
}) {
  const progress = ((step + 1) / total) * 100
  const isLast = step === total - 1
  const frame = fill
    ? `flex h-full min-h-0 w-full max-w-none flex-1 flex-col px-4 py-3 sm:px-5 ${glassPanel}`
    : `${onboardingCard} h-[90dvh]`

  return (
    <form
      className={`${frame} overflow-hidden ${className}`}
      style={tone ? { backgroundColor: tone } : undefined}
      onSubmit={(event) => {
        event.preventDefault()
        onNext()
      }}
    >
      <div className="shrink-0">
        <p className="text-xs font-semibold text-zinc-600">
          Step {step + 1}/{total}
        </p>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full border-2 border-black bg-white">
          <div className="h-full bg-[#ffe14a] transition-[width]" style={{ width: `${progress}%` }} />
        </div>
        <h1 className="mt-2 text-xl font-extrabold leading-tight tracking-tight text-zinc-950">{title}</h1>
        <p className="mt-0.5 text-xs leading-4 text-zinc-600">{description}</p>
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
      <div className="mt-4 shrink-0">
        {notice ? (
          <p className="mb-2 text-xs leading-4 text-red-700" role="alert">
            {notice}
          </p>
        ) : null}
        <div className="flex flex-wrap justify-end gap-2">
          {onCancel ? (
            <RippleButton
              type="button"
              disabled={busy}
              onClick={onCancel}
              className="h-9 rounded-xl border-[2.5px] border-black bg-white px-4 text-sm font-semibold text-zinc-950 shadow-[2px_2px_0_#111] disabled:opacity-40"
            >
              Cancel
            </RippleButton>
          ) : null}
          <RippleButton
            type="button"
            disabled={step === 0 || busy}
            onClick={onBack}
            className="h-9 rounded-xl border-[2.5px] border-black bg-white px-4 text-sm font-semibold text-zinc-950 shadow-[2px_2px_0_#111] disabled:opacity-40"
          >
            Back
          </RippleButton>
          <RippleButton
            type="submit"
            disabled={busy}
            className="h-9 rounded-xl border-[2.5px] border-black bg-[#ffe14a] px-5 text-sm font-semibold text-zinc-950 shadow-[2px_2px_0_#111] disabled:opacity-60"
          >
            {busy ? "Please wait..." : isLast ? submitLabel : "Next"}
          </RippleButton>
          {onLaunch && isLast ? (
            <RippleButton
              type="button"
              disabled={busy}
              onClick={onLaunch}
              className="h-9 rounded-xl border-[2.5px] border-black px-5 text-sm font-extrabold text-zinc-950 shadow-[2px_2px_0_#111] disabled:opacity-60"
              style={{ backgroundColor: "#c6f135" }}
            >
              {busy ? "Please wait..." : "Launch campaign"}
            </RippleButton>
          ) : null}
        </div>
      </div>
    </form>
  )
}
