"use client"

import { BrandSectionNav } from "@/components/layout/brand-section-nav"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ChartColumn,
  Clapperboard,
  Compass,
  House,
  MessageCircle,
  UserRound,
  Wallet,
} from "lucide-react"
import {
  dashboardLinks,
  dashboardNavigation,
} from "@/config/dashboard-navigation"
import type { DashboardRole } from "@/types/dashboard"

const icons = {
  home: House,
  explore: Compass,
  campaigns: Clapperboard,
  messages: MessageCircle,
  earnings: Wallet,
  profile: UserRound,
  analytics: ChartColumn,
}

/** Sidebar links on desktop, and the bottom bar on a phone. */

export function DashboardNav({
  layout,
  messageUnread,
  role = "creator",
  preview = false,
  campaignCounts,
}: {
  layout: "side" | "bottom"
  messageUnread: number
  role?: DashboardRole
  preview?: boolean
  campaignCounts?: Record<string, number>
}) {
  const pathname = usePathname()
  const row =
    layout === "bottom" ? "flex justify-around overflow-x-auto" : "grid gap-1"
  return (
    <nav className={row} aria-label={role === "brand" ? "Brand" : "Creator"}>
      {dashboardNavigation[role].map((item) => {
        const href = preview
          ? item.href.replace(/^\/brand/, "/preview/brand")
          : item.href
        if (role === "brand" && (item.icon === "campaigns" || item.icon === "explore"))
          return (
            <BrandSectionNav
              key={item.href}
              section={item.icon}
              layout={layout}
              pathname={pathname}
              preview={preview}
              counts={item.icon === "campaigns" ? campaignCounts : undefined}
            />
          )
        if (role === "creator" && item.icon === "campaigns")
          return (
            <BrandSectionNav
              key={item.href}
              section="creator-campaigns"
              layout={layout}
              pathname={pathname}
              preview={preview}
              counts={campaignCounts}
            />
          )
        const Icon = icons[item.icon]
        const active = isActive(
          pathname,
          href,
          preview ? "/preview/brand" : dashboardLinks(role).home
        )
        const label = layout === "bottom" ? item.short : item.label
        return (
          <Link
            key={item.href}
            href={href}
            prefetch={true}
            aria-current={active ? "page" : undefined}
            className={linkClass(active, layout)}
          >
            <span className="relative">
              <Icon size={18} aria-hidden="true" />
              {item.icon === "messages" && messageUnread > 0 ? (
                <span className="absolute -right-1.5 -top-1 size-2 rounded-full bg-hive-lime" />
              ) : null}
            </span>
            <span
              className={
                layout === "bottom" ? "text-[10px] leading-none" : "text-sm"
              }
            >
              {label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}

function isActive(pathname: string, href: string, home: string) {
  if (href === home) return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}

function linkClass(active: boolean, layout: "side" | "bottom") {
  const shape =
    layout === "bottom"
      ? "min-w-0 flex-1 flex-col gap-1 px-1 py-2"
      : "gap-3 px-3 py-2.5"
  const color = active
    ? "bg-hive-lime text-zinc-950"
    : "text-white/80 hover:bg-white/10"
  return `flex items-center rounded-2xl font-medium ${shape} ${color}`
}
