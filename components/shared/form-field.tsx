/** Shared field wrapper keeps labels and validation messages consistent. */
import type { ReactNode } from "react"

export function FormField({
  label,
  id,
  hint,
  error,
  fill = false,
  children,
}: {
  label: ReactNode
  id?: string
  hint?: string
  error?: string
  /** Let a multiline box grow to the height of its column. */
  fill?: boolean
  children: ReactNode
}) {
  return (
    <div className={fill ? "flex h-full min-h-0 min-w-0 flex-1 flex-col gap-1.5" : "grid min-w-0 gap-1.5"}>
      {id ? (
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
      ) : (
        <p className="text-sm font-medium">{label}</p>
      )}
      {children}
      {hint && <p className="text-xs text-white/60">{hint}</p>}
      {error && (
        <p role="alert" className="text-sm text-rose-200">
          {error}
        </p>
      )}
    </div>
  )
}
