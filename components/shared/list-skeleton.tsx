/** Grey glass rows while a list is loading. */

import { glassPanel } from "@/components/shared/glass"

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="grid gap-3" aria-hidden="true">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={`h-24 animate-pulse bg-white/10 ${glassPanel}`} />
      ))}
    </div>
  )
}
