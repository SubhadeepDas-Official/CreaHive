"use client"

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bell } from "lucide-react"
import { dashboardLinks } from "@/config/dashboard-navigation"
import { ProfilePhoto } from "@/components/shared/profile-photo"
import { useDemoToast } from "@/components/shared/demo-toast"
import type { DashboardRole } from "@/types/dashboard"

/** Bell and avatar. The menu links to Profile, Settings, and Log out. */

export function DashboardMenu({
  name,
  initials,
  photoUrl,
  unread,
  logout,
  role = "creator",
  preview = false,
}: {
  name: string
  initials: string
  photoUrl?: string
  unread: number
  logout: () => Promise<void>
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
        className="relative grid size-11 place-items-center rounded-xl border-[2.5px] border-black bg-white text-zinc-950 shadow-[3px_3px_0_#111]"
        aria-label={
          unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
        }
      >
        <Bell size={18} />
        {unread > 0 ? (
          <span className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-md border-[2px] border-black bg-[#ff5a7a] px-1 text-[10px] font-extrabold text-zinc-950">
            {unread}
          </span>
        ) : null}
      </Link>
      <div className="relative" ref={box} onKeyDown={handleMenuKey}>
        <button
          type="button"
          className="grid size-11 place-items-center overflow-hidden rounded-xl border-[2.5px] border-black bg-[#ffe14a] text-sm font-extrabold text-zinc-950 shadow-[3px_3px_0_#111]"
          aria-expanded={open}
          aria-haspopup="menu"
          onPointerEnter={() => router.prefetch(settingsHref)}
          onFocus={() => router.prefetch(settingsHref)}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{name}</span>
          <ProfilePhoto
            src={photoUrl}
            initials={initials}
            className="size-11 text-sm font-extrabold text-zinc-950"
          />
        </button>
        {open ? (
          <div
            className="dashboard-overlay absolute right-0 z-30 mt-2 w-44 rounded-xl border-[2.5px] border-black bg-white p-1 text-sm font-semibold text-zinc-950 shadow-[4px_4px_0_#111]"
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
                className="w-full rounded-lg px-3 py-2 text-left font-bold hover:bg-[#fff7c2]"
                onClick={() => toast("Log out from your account. This preview has no session.")}
              >
                Log out
              </button>
            ) : (
              <form action={logout}>
                <button
                  type="submit"
                  className="w-full rounded-lg px-3 py-2 text-left font-bold hover:bg-[#fff7c2]"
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
      className="block rounded-lg px-3 py-2 font-bold hover:bg-[#fff7c2]"
      onClick={onClick}
    >
      {children}
    </Link>
  )
}
