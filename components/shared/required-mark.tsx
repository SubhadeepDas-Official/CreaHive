/** Red star that appears only after Next, beside a field that is still empty. */

export function RequiredMark({ className = "ml-1" }: { className?: string }) {
  return (
    <span className={`text-lg font-black leading-none text-[#ff1744] [text-shadow:1px_1px_0_#111] ${className}`} aria-hidden>
      *
    </span>
  )
}

/** True when this field, or one of its parts, failed the last Next check. */
export function fieldIsMissing(missing: Record<string, string>, field: string) {
  return Object.keys(missing).some((key) => key === field || key.startsWith(`${field}.`))
}

export function MissingMark({
  missing,
  field,
}: {
  missing: Record<string, string>
  field: string
}) {
  const shown = fieldIsMissing(missing, field)
  // The slot is always the same size, so a star cannot push the fields down.
  return (
    <span className="relative ml-0.5 inline-block h-[1em] w-[0.8em]" aria-hidden>
      {shown ? (
        <span className="absolute bottom-0 left-0 text-lg font-black leading-none text-[#ff1744] [text-shadow:1px_1px_0_#111]">
          *
        </span>
      ) : null}
    </span>
  )
}
