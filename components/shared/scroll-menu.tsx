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
      className={`hide-scrollbar relative grid h-full content-start gap-1 overflow-y-auto overscroll-contain rounded-2xl border-[2.5px] border-black bg-white p-1 ${comfortable ? "auto-rows-[44px]" : "auto-rows-[2.25rem]"}`}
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
            className={`flex items-center justify-center rounded-xl px-1 text-center text-xs font-semibold ${selected ? "border-[2.5px] border-black bg-[#ffe14a] text-zinc-950 shadow-[2px_2px_0_#111]" : "text-zinc-700"}`}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
