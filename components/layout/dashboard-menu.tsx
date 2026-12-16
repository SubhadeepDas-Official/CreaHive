"use client"

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bell } from "lucide-react"
import { dashboardLinks } from "@/config/dashboard-navigation"
import { useDemoToast } from "@/components/shared/demo-toast"
import type { DashboardRole } from "@/types/dashboard"
import { ThemeToggle } from "@/components/layout/theme-toggle"

/** Bell, light/dark switch, and avatar. The menu links to Profile, Settings, and Log out. */

export function DashboardMenu({
  name,
  initials,
  unread,
  logout,
  theme,
  onToggleTheme,
  role = "creator",
  preview = false,
}: {
  name: string
  initials: string
  unread: number
  logout: () => Promise<void>
  theme: "dark" | "light"
  onToggleTheme: () => void
  role?: DashboardRole
  preview?: boolean
}) {
  const router = useRouter()
  const toast = useDemoToast()
  const links = dashboardLinks(role)
  const url = (href: string) =>
    preview ? href.replace(/^\/brand/, "/preview/brand") : href
  const settingsHref = url(links.settings)
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // This link is hidden until the menu opens, so viewport prefetch starts too late.
    router.prefetch(settingsHref)
  }, [router, settingsHref])

  useEffect(() => {
    if (open)
      box.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [open])

  function handleMenuKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && open) {
      event.preventDefault()
      setOpen(false)
      box.current?.querySelector<HTMLElement>('[aria-haspopup="menu"]')?.focus()
      return
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault()
        setOpen(true)
      }
      return
    }
    event.preventDefault()
    const items = Array.from(
      box.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    )
    if (!items.length) return
    const current = items.findIndex((item) => item === document.activeElement)
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? items.length - 1
          : (current + (event.key === "ArrowUp" ? -1 : 1) + items.length) %
            items.length
    items[next]?.focus()
  }

  useEffect(() => {
    function close(event: MouseEvent) {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", close)
    return () => document.removeEventListener("mousedown", close)
  }, [])

  return (
    <div className="flex items-center gap-2">
      <Link
        href={url(links.notifications)}
        prefetch={true}
        className="relative grid size-11 place-items-center rounded-full border border-white/30 bg-white/10 text-white"
        aria-label={
          unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
        }
      >
        <Bell size={18} />
        {unread > 0 ? (
          <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-hive-lime px-1 text-[10px] font-semibold text-zinc-950">
            {unread}
          </span>
        ) : null}
      </Link>
      <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      <div className="relative" ref={box} onKeyDown={handleMenuKey}>
        <button
          type="button"
          className="grid size-11 place-items-center rounded-full bg-hive-lime text-sm font-semibold text-zinc-950"
          aria-expanded={open}
          aria-haspopup="menu"
          onPointerEnter={() => router.prefetch(settingsHref)}
          onFocus={() => router.prefetch(settingsHref)}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{name}</span>
          {initials}
        </button>
        {open ? (
          <div
            className="dashboard-overlay absolute right-0 z-30 mt-2 w-44 rounded-2xl border border-white/30 p-1 text-sm text-white shadow-xl"
            role="menu"
          >
            <MenuLink href={url(links.profile)} onClick={() => setOpen(false)}>
              Profile
            </MenuLink>
            <MenuLink href={settingsHref} onClick={() => setOpen(false)}>
              Settings
            </MenuLink>
            {preview ? (
              <button
                type="button"
                role="menuitem"
                className="w-full rounded-xl px-3 py-2 text-left hover:bg-white/10"
                onClick={() => toast("Log out from your account. This preview has no session.")}
              >
                Log out
              </button>
            ) : (
              <form action={logout}>
                <button
                  type="submit"
                  className="w-full rounded-xl px-3 py-2 text-left hover:bg-white/10"
                  role="menuitem"
                >
                  Log out
                </button>
              </form>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function MenuLink({
  href,
  onClick,
  children,
}: {
  href: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      prefetch={true}
      role="menuitem"
      className="block rounded-xl px-3 py-2 hover:bg-white/10"
      onClick={onClick}
    >
      {children}
    </Link>
  )
}
