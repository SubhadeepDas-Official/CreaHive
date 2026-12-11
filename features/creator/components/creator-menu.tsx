"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Bell } from "lucide-react"
import { routes } from "@/config/routes"
import { ThemeToggle } from "@/features/creator/components/theme-toggle"

/** Bell, light/dark switch, and avatar. The menu links to Profile, Settings, and Log out. */

export function CreatorMenu({
  name,
  initials,
  unread,
  logout,
  theme,
  onToggleTheme,
}: {
  name: string
  initials: string
  unread: number
  logout: () => Promise<void>
  theme: "dark" | "light"
  onToggleTheme: () => void
}) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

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
        href={routes.creatorNotifications}
        className="relative grid size-11 place-items-center rounded-full border border-white/30 bg-white/10 text-white"
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
      >
        <Bell size={18} />
        {unread > 0 ? (
          <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-hive-lime px-1 text-[10px] font-semibold text-zinc-950">
            {unread}
          </span>
        ) : null}
      </Link>
      <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      <div className="relative" ref={box}>
        <button
          type="button"
          className="grid size-11 place-items-center rounded-full bg-hive-lime text-sm font-semibold text-zinc-950"
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{name}</span>
          {initials}
        </button>
        {open ? (
          <div className="absolute right-0 z-30 mt-2 w-44 rounded-2xl border border-white/30 bg-zinc-950/90 p-1 text-sm text-white shadow-xl" role="menu">
            <MenuLink href={routes.creatorProfile} onClick={() => setOpen(false)}>
              Profile
            </MenuLink>
            <MenuLink href={routes.creatorSettings} onClick={() => setOpen(false)}>
              Settings
            </MenuLink>
            <form action={logout}>
              <button type="submit" className="w-full rounded-xl px-3 py-2 text-left hover:bg-white/10" role="menuitem">
                Log out
              </button>
            </form>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function MenuLink({ href, onClick, children }: { href: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <Link href={href} role="menuitem" className="block rounded-xl px-3 py-2 hover:bg-white/10" onClick={onClick}>
      {children}
    </Link>
  )
}
