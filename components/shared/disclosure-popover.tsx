"use client"

/** Native nonmodal popover: repeat click, Escape and outside click all dismiss it. */
import { useEffect, useId, useState, type ReactNode } from "react"
import { ghostButton } from "@/components/shared/glass"

export function DisclosurePopover({
  label,
  trigger,
  width = 640,
  children,
  appearance = "panel",
  triggerClassName,
}: {
  label: string
  trigger: ReactNode
  width?: number
  appearance?: "panel" | "menu"
  triggerClassName?: string
  children: (close: () => void) => ReactNode
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState({ top: 100, right: 16, width })
  useEffect(() => {
    // A changed viewport invalidates the popup's anchor position.
    const dismiss = () => {
      const panel = document.getElementById(id)
      if (panel?.matches(":popover-open")) panel.hidePopover()
    }
    window.addEventListener("resize", dismiss)
    return () => window.removeEventListener("resize", dismiss)
  }, [id])
  function close() {
    document.getElementById(id)?.hidePopover()
    document.getElementById(`${id}-trigger`)?.focus()
  }
  return (
    <>
      <button
        id={`${id}-trigger`}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        aria-haspopup={appearance === "menu" ? "menu" : "dialog"}
        popoverTarget={id}
        popoverTargetAction="toggle"
        className={triggerClassName ?? `${ghostButton} gap-2`}
        onKeyDown={event => {
          if (appearance !== "menu" || !["ArrowDown", "ArrowUp"].includes(event.key)) return
          event.preventDefault()
          const panel = document.getElementById(id)
          if (!panel?.matches(":popover-open")) event.currentTarget.click()
          const last = event.key === "ArrowUp"
          requestAnimationFrame(() => {
            const entries = panel?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')
            if (entries?.length) entries[last ? entries.length - 1 : 0].focus()
          })
        }}
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect()
          const available = Math.min(window.innerWidth - 32, width)
          setPosition({
            top: Math.max(
              16,
              Math.min(rect.bottom + 8, window.innerHeight - (appearance === "menu" ? Math.min(440, window.innerHeight - 32) : 180))
            ),
            right: Math.max(
              16,
              Math.min(
                window.innerWidth - rect.right,
                window.innerWidth - available - 16
              )
            ),
            width: available,
          })
        }}
      >
        {trigger}
      </button>
      <div
        id={id}
        popover="auto"
        role={appearance === "menu" ? "menu" : "dialog"}
        aria-label={label}
        onToggle={(event) =>
          setOpen(event.currentTarget.matches(":popover-open"))
        }
        style={{
          ...position,
          maxWidth: "calc(100vw - 32px)",
          maxHeight: `calc(100dvh - ${position.top + 16}px)`,
        }}
        onKeyDown={event => {
          if (appearance !== "menu" || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
          const entries = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)'))
          if (!entries.length) return
          event.preventDefault()
          const index = entries.indexOf(document.activeElement as HTMLButtonElement)
          entries[event.key === "Home" ? 0 : event.key === "End" ? entries.length - 1 : (index + (event.key === "ArrowUp" ? -1 : 1) + entries.length) % entries.length]?.focus()
        }}
        className="dashboard-overlay fixed bottom-auto left-auto m-0 max-w-none overflow-y-auto rounded-2xl border border-white/30 p-4 text-white shadow-xl animate-in fade-in zoom-in-95 duration-150 motion-reduce:animate-none"
      >
        {appearance !== "menu" && <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">{label}</h2>
          <button
            type="button"
            aria-label={`Close ${label.toLowerCase()}`}
            onClick={close}
            className="grid size-9 place-items-center rounded-full bg-white/10"
          >
            ×
          </button>
        </div>}
        {children(close)}
      </div>
    </>
  )
}
