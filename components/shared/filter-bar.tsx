/** The row of filters above a list. Each screen passes its own fields. */

import { glassPanel } from "@/components/shared/glass"

export function FilterBar({
  label,
  children,
  plain = false,
}: {
  label: string
  children: React.ReactNode
  plain?: boolean
}) {
  return (
    <fieldset
      className={`grid gap-3 sm:grid-cols-2 lg:grid-cols-3 ${plain ? "" : `p-3 ${glassPanel}`}`}
    >
      <legend className="sr-only">{label}</legend>
      {children}
    </fieldset>
  )
}
