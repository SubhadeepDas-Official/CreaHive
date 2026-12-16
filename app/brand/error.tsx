"use client"

/** A route failure never exposes internal diagnostics to the brand. */
import { ErrorState } from "@/components/shared/error-state"
import { limeButton } from "@/components/shared/glass"

export default function BrandError({ reset }: { reset: () => void }) {
  return (
    <div className="grid gap-4">
      <ErrorState title="We could not load this brand screen" />
      <button
        type="button"
        onClick={reset}
        className={`${limeButton} justify-self-start`}
      >
        Try again
      </button>
    </div>
  )
}
