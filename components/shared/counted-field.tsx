"use client"

import { onboardingField } from "@/components/shared/form-styles"

/** A text box that shows how many characters are left. */

export function CountedField({
  id,
  value,
  max,
  placeholder,
  multiline,
  fill,
  onChange,
}: {
  id?: string
  value: string
  max: number
  placeholder: string
  multiline?: boolean
  /** Stretch the box to fill the space above the next section. */
  fill?: boolean
  onChange: (value: string) => void
}) {
  function change(next: string) {
    onChange(next.slice(0, max))
  }

  const counter = (
    <span className="text-xs tabular-nums text-white/60">
      {value.length}/{max}
    </span>
  )

  if (multiline) {
    return (
      <div className={fill ? "relative flex min-h-0 flex-1 flex-col" : "relative"}>
        <textarea
          id={id}
          aria-label={id ? undefined : placeholder}
          value={value}
          maxLength={max}
          rows={fill ? undefined : 2}
          placeholder={placeholder}
          onChange={(event) => change(event.target.value)}
          className={
            fill
              ? "min-h-16 w-full flex-1 resize-none rounded-2xl border border-white/40 bg-white/10 px-3 py-2 pr-14 text-sm text-white outline-none placeholder:text-white/50 focus:border-white"
              : "w-full resize-none rounded-2xl border border-white/40 bg-white/10 px-3 py-1.5 pr-14 text-sm text-white outline-none placeholder:text-white/50 focus:border-white"
          }
        />
        <div className="pointer-events-none absolute right-3 bottom-1.5">{counter}</div>
      </div>
    )
  }

  return (
    <div>
      <input
        id={id}
        aria-label={id ? undefined : placeholder}
        value={value}
        maxLength={max}
        placeholder={placeholder}
        onChange={(event) => change(event.target.value)}
        className={onboardingField}
      />
      <div className="mt-1 flex justify-end">{counter}</div>
    </div>
  )
}
