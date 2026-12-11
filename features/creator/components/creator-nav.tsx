"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Clapperboard, Compass, House, MessageCircle, UserRound, Wallet } from "lucide-react"
import { routes } from "@/config/routes"
import { creatorNav } from "@/features/creator/constants"

const icons = {
  home: House,
  explore: Compass,
  campaigns: Clapperboard,
  messages: MessageCircle,
  earnings: Wallet,
  profile: UserRound,
}

/** Sidebar links on desktop, and the bottom bar on a phone. */

export function CreatorNav({
  layout,
  messageUnread,
}: {
  layout: "side" | "bottom"
  messageUnread: number
}) {
  const pathname = usePathname()
  const row = layout === "bottom" ? "flex justify-around" : "grid gap-1"
  return (
    <nav className={row} aria-label="Creator">
      {creatorNav.map((item) => {
        const Icon = icons[item.icon]
        const active = isActive(pathname, item.href)
        const label = layout === "bottom" ? item.short : item.label
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={linkClass(active, layout)}
          >
            <span className="relative">
              <Icon size={18} aria-hidden="true" />
              {item.href === routes.creatorMessages && messageUnread > 0 ? (
                <span className="absolute -right-1.5 -top-1 size-2 rounded-full bg-hive-lime" />
              ) : null}
            </span>
            <span className={layout === "bottom" ? "text-[10px] leading-none" : "text-sm"}>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

function isActive(pathname: string, href: string) {
  if (href === routes.creator) return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}

function linkClass(active: boolean, layout: "side" | "bottom") {
  const shape = layout === "bottom" ? "min-w-0 flex-1 flex-col gap-1 px-1 py-2" : "gap-3 px-3 py-2.5"
  const color = active ? "bg-hive-lime text-zinc-950" : "text-white/80 hover:bg-white/10"
  return `flex items-center rounded-2xl font-medium ${shape} ${color}`
}
