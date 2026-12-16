/** Shared field wrapper keeps labels and validation messages consistent. */
export function FormField({
  label,
  id,
  hint,
  error,
  children,
}: {
  label: string
  id?: string
  hint?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="grid min-w-0 gap-1.5">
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
