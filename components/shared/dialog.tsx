"use client"

/** Shared frosted modal for auth and dashboards; notice keeps auth’s explicit action. */
import { useEffect, useId, useRef } from "react"

export function Dialog({
  open,
  title,
  onClose,
  children,
  variant = "default",
  size = "default",
}: {
  open: boolean
  variant?: "default" | "notice"
  size?: "default" | "wide"
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (open && dialog && !dialog.open) dialog.showModal()
    if (!open && dialog?.open) dialog.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        if (variant === "notice") event.preventDefault()
        else onClose()
      }}
      onClose={variant === "notice" ? undefined : onClose}
      className={`dashboard-overlay fixed m-auto max-h-[90dvh] overflow-y-auto rounded-[28px] border border-white/35 text-white ${variant === "notice" ? "w-[min(92vw,384px)] px-6 py-7 text-center" : size === "wide" ? "w-[92vw] max-w-none p-5 lg:w-[80vw]" : "w-[min(92vw,640px)] p-5"}`}
    >
      <div className={variant === "notice" ? "" : "mb-4 flex items-center justify-between gap-3"}>
        <h2 id={titleId} className={variant === "notice" ? "text-2xl font-semibold tracking-tight" : "text-lg font-semibold"}>
          {title}
        </h2>
        {variant !== "notice" && <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10"
        >
          ×
        </button>}
      </div>
      {open ? children : null}
    </dialog>
  )
}
