"use client"

import { Moon, Sun } from "lucide-react"

/** Pill switch. The lime thumb slides between dark and light. */

export function ThemeToggle({
  theme,
  onToggle,
}: {
  theme: "dark" | "light"
  onToggle: () => void
}) {
  const light = theme === "light"
  return (
    <button
      type="button"
      role="switch"
      aria-checked={light}
      aria-label={light ? "Light mode" : "Dark mode"}
      onClick={onToggle}
      className="relative h-11 w-[4.75rem] shrink-0 rounded-full border border-white/30 bg-white/10"
    >
      {light ? (
        <span className="pointer-events-none absolute inset-y-0 left-2.5 grid place-items-center text-white/80">
          <Moon size={14} aria-hidden />
        </span>
      ) : (
        <span className="pointer-events-none absolute inset-y-0 right-2.5 grid place-items-center text-white/80">
          <Sun size={14} aria-hidden />
        </span>
      )}
      <span
        className={`absolute top-1 left-1 grid size-9 place-items-center rounded-full bg-hive-lime text-zinc-950 transition-transform duration-300 ease-out motion-reduce:transition-none ${
          light ? "translate-x-8" : "translate-x-0"
        }`}
      >
        {light ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
      </span>
    </button>
  )
}
