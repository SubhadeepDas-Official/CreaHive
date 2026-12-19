/** Shown when a list has nothing to display. */

import { glassPanel } from "@/components/shared/glass"

export function EmptyState({
  title,
  body,
  className = "",
}: {
  title: string
  body: string
  className?: string
}) {
  return (
    <div className={`px-5 py-10 text-center ${glassPanel} ${className}`}>
      <p className="text-base font-semibold">{title}</p>
      <p className="mt-1 text-sm text-white/70">{body}</p>
    </div>
  )
}
