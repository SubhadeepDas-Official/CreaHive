"use client"

/** A route failure never exposes internal diagnostics to the creator. */
import { ErrorState } from "@/components/shared/error-state"
import { limeButton } from "@/components/shared/glass"

export default function CreatorError({ reset }: { reset: () => void }) {
  return (
    <div className="grid gap-4">
      <ErrorState title="We could not load this creator screen" />
      <button type="button" onClick={reset} className={`${limeButton} justify-self-start`}>
        Try again
      </button>
    </div>
  )
}
