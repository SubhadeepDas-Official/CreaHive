"use client"

/** Switcher for a screen. The selected tab is neon green. */

export function Tabs({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string
  tabs: { id: string; label: string; count?: number }[]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label={label}>
      {tabs.map((tab) => {
        const selected = tab.id === value
        const count = tab.count === undefined ? "" : ` ${tab.count}`
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            className={
              selected
                ? "shrink-0 rounded-full bg-hive-lime px-3 py-2 text-sm font-semibold text-zinc-950"
                : "shrink-0 rounded-full border border-white/30 bg-white/10 px-3 py-2 text-sm font-medium text-white"
            }
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
            {count}
          </button>
        )
      })}
    </div>
  )
}
