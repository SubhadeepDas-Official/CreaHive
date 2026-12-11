/** Shown when a list could not be loaded. The message stays generic. */

import { glassPanel } from "@/components/shared/glass"

export function ErrorState({
  title = "We could not load this",
  body = "Refresh the page and try again.",
}: {
  title?: string
  body?: string
}) {
  return (
    <div className={`px-5 py-10 text-center ${glassPanel}`} role="alert">
      <p className="text-base font-semibold">{title}</p>
      <p className="mt-1 text-sm text-white/70">{body}</p>
    </div>
  )
}
