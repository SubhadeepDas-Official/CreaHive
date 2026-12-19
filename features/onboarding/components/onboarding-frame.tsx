import type { ReactNode } from "react"

/** Full-page frame. The page behind it is the auth grid, so this layer stays clear. */

export function OnboardingFrame({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-0 overflow-hidden text-zinc-950">
      <div className="relative flex h-full items-center justify-center px-3 sm:px-6">
        {children}
      </div>
    </div>
  )
}
