"use client"

/** A public-page failure stays generic. Signed-in areas use their own error screens. */
import { ErrorState } from "@/components/shared/error-state"
import { limeButton } from "@/components/shared/glass"

export default function RootError({ reset }: { reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-zinc-950 p-6 text-white">
      <div className="grid w-full max-w-md gap-4">
        <ErrorState title="We could not load this page" />
        <button type="button" onClick={reset} className={`${limeButton} justify-self-center`}>
          Try again
        </button>
      </div>
    </main>
  )
}
