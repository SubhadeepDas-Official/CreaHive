"use client"

/** Shared scrollable calendar menu; keyboard arrows select adjacent items. */
function keepSelectedVisible(node: HTMLButtonElement | null) {
  const list = node?.parentElement
  if (!node || !list) return
  const top =
    node.getBoundingClientRect().top -
    list.getBoundingClientRect().top +
    list.scrollTop
  const bottom = top + node.offsetHeight
  if (top < list.scrollTop) list.scrollTop = top
  if (bottom > list.scrollTop + list.clientHeight)
    list.scrollTop = bottom - list.clientHeight
}

export function ScrollMenu({
  label,
  items,
  value,
  onChange,
  comfortable = false,
}: {
  label: string
  items: readonly { id: string; label: string }[]
  value: string
  onChange: (id: string) => void
  comfortable?: boolean
}) {
  return (
    <div
      role="listbox"
      aria-label={label}
      aria-orientation="vertical"
      className={`hide-scrollbar relative grid h-full content-start overflow-y-auto overscroll-contain rounded-2xl border border-white/15 ${comfortable ? "auto-rows-[44px]" : "auto-rows-[20%]"}`}
    >
      {items.map((item) => {
        const selected = item.id === value
        return (
          <button
            key={item.id}
            type="button"
            role="option"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onKeyDown={(event) => {
              if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key))
                return
              event.preventDefault()
              const index = items.findIndex((option) => option.id === value)
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? items.length - 1
                    : Math.max(
                        0,
                        Math.min(
                          items.length - 1,
                          index + (event.key === "ArrowDown" ? 1 : -1)
                        )
                      )
              onChange(items[next].id)
              event.currentTarget.parentElement
                ?.querySelectorAll<HTMLButtonElement>("button")
                [next]?.focus()
            }}
            ref={selected ? keepSelectedVisible : undefined}
            onClick={() => onChange(item.id)}
            className={`flex items-center justify-center rounded-lg px-1 text-center text-xs font-semibold ${selected ? "bg-hive-lime text-zinc-950" : "text-white/70 hover:bg-white/10"}`}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
