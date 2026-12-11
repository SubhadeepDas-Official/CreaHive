import type { ReactNode } from "react"

/** Full-viewport background for both creator and brand onboarding. It stays fixed, so scrolling cannot reveal the white page behind it. */

const backdrop = "#140428"

export function OnboardingFrame({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-0 overflow-hidden" style={{ backgroundColor: backdrop }}>
      <style>{`html,body{background:${backdrop};overscroll-behavior:none}`}</style>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url(/marketing/onboarding-bg.png)" }}
      />
      <div className="relative flex h-full items-center justify-center px-3 sm:px-6">
        {children}
      </div>
    </div>
  )
}
