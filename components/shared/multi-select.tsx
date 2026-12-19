"use client"

import { useState } from "react"
import type { ProfileOption } from "@/config/profile-options"

/** Pill choices. Pass max when the schema allows only a few, such as 3 niches. */

export function MultiSelect({
  options,
  value,
  max,
  fill,
  spread = false,
  size = "sm",
  onChange,
}: {
  options: readonly ProfileOption[]
  value: string[]
  max?: number
  /** Stretch the rows so the group fills its space. Each pill stays as wide as its label. */
  fill?: boolean
  /** Spread the pills down through the leftover height of the section. */
  spread?: boolean
  /** sm is the compact pill. md is a little taller, still only as wide as the word. */
  size?: "sm" | "md"
  onChange: (value: string[]) => void
}) {
  const [hint, setHint] = useState("")

  function toggle(id: string) {
    if (value.includes(id)) {
      setHint("")
      onChange(value.filter((item) => item !== id))
      return
    }
    if (max && value.length >= max) {
      setHint(`Choose up to ${max}.`)
      return
    }
    setHint("")
    onChange([...value, id])
  }

  const shape = spread
    ? "inline-flex h-10 w-fit shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border px-3.5 text-sm"
    : size === "md"
      ? "inline-flex w-fit shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border px-[0.79rem] py-[0.45rem] text-[0.79rem]"
      : "inline-flex w-fit shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs"

  return (
    <div className={fill || spread ? "flex h-full min-h-0 flex-1 flex-col" : undefined}>
      <div className={spread ? "flex h-full min-h-0 flex-1 flex-wrap content-evenly gap-x-2 gap-y-3" : size === "md" ? "flex flex-wrap gap-[0.45rem]" : "flex flex-wrap gap-1"}>
        {options.map((option) => {
          const selected = value.includes(option.id)
          const tone = selected
            ? "border-[2.5px] border-black bg-[#ffe14a] text-zinc-950 shadow-[2px_2px_0_#111]"
            : "border-[2.5px] border-black bg-white text-zinc-800"
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => toggle(option.id)}
              className={`${shape} ${tone}`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      {hint ? <p className="mt-2 text-sm text-white/70">{hint}</p> : null}
    </div>
  )
}
