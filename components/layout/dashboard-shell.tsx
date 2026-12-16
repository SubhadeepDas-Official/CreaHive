"use client"

import Image from "next/image"
import { useMessageUnread } from "@/features/chat/components/unread-provider"
import { usePathname } from "next/navigation"
import { DashboardPrefetch } from "@/components/layout/dashboard-prefetch"
import { DashboardStars } from "@/components/layout/dashboard-stars"
import { glassPanel } from "@/components/shared/glass"
import {
  dashboardLinks,
  dashboardNavigation,
} from "@/config/dashboard-navigation"
import { useDashboardTheme } from "@/components/layout/use-dashboard-theme"
import { DashboardMenu } from "@/components/layout/dashboard-menu"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { DemoToastProvider } from "@/components/shared/demo-toast"
import type { DashboardRole, DashboardShellData } from "@/types/dashboard"

/** Logged-in creator frame: glass sidebar, phone tab bar, and a dark or light background. */

export function DashboardShell({
  shell,
  logout,
  children,
  role = "creator",
  preview = false,
}: {
  shell: DashboardShellData
  logout: () => Promise<void>
  children: React.ReactNode
  role?: DashboardRole
  preview?: boolean
}) {
  const liveUnread = useMessageUnread()
  const title = sectionTitle(
    usePathname().replace(/^\/preview\/brand/, "/brand"),
    role
  )
  const { theme, toggleTheme } = useDashboardTheme()

  return (
    <DemoToastProvider>
      <div
        className="relative isolate min-h-dvh overscroll-none bg-black text-white"
        style={{
          backgroundColor: "var(--creator-backdrop, #000)",
          backgroundImage: "none",
        }}
      >
        <DashboardStars />
        <DashboardPrefetch role={role} preview={preview} />
        <div className="flex min-h-dvh w-full lg:gap-8 lg:py-4 lg:pr-5 lg:pl-5">
          <aside
            className={`sticky top-4 hidden h-[calc(100dvh-2rem)] w-60 shrink-0 flex-col justify-between gap-3 p-4 lg:flex ${glassPanel}`}
          >
            <div className="hide-scrollbar min-h-0 flex-1 overflow-y-auto">
              <div className="mb-6 flex items-center gap-2 px-1">
                <Image
                  src="/marketing/brand-mark.png"
                  alt=""
                  width={28}
                  height={28}
                  className={theme === "dark" ? "invert" : undefined}
                />
                <span className="text-lg font-extrabold tracking-tight">
                  CreaHive
                </span>
              </div>
              <DashboardNav
                layout="side"
                messageUnread={liveUnread ?? shell.messageUnread}
                role={role}
                campaignCounts={shell.campaignCounts}
                preview={preview}
              />
            </div>
            <div className="flex shrink-0 items-center gap-3 rounded-2xl bg-white/10 px-3 py-2">
              <span className="grid size-9 place-items-center rounded-full bg-hive-lime text-xs font-semibold text-zinc-950">
                {shell.initials}
              </span>
              <span>
                <span className="block text-sm font-semibold">
                  {shell.name}
                </span>
                <span className="block text-xs text-white/60">
                  {role === "brand" ? "Brand" : "Creator"}
                </span>
              </span>
            </div>
          </aside>
          <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
            <header className="creator-topbar sticky top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 backdrop-blur-xl">
              <span className="text-base font-extrabold tracking-tight lg:hidden">
                CreaHive
              </span>
              <span className="hidden text-sm text-white/70 lg:block">
                {title}
              </span>
              <DashboardMenu
                name={shell.name}
                initials={shell.initials}
                unread={shell.notificationUnread}
                logout={logout}
                theme={theme}
                onToggleTheme={toggleTheme}
                role={role}
                preview={preview}
              />
            </header>
            <div className="flex-1 px-4 py-4 lg:px-0">{children}</div>
          </div>
        </div>
        <div className="creator-tabbar fixed inset-x-0 bottom-0 z-20 border-t px-1 py-1 backdrop-blur-xl lg:hidden">
          <DashboardNav
            layout="bottom"
            messageUnread={liveUnread ?? shell.messageUnread}
            campaignCounts={shell.campaignCounts}
            role={role}
            preview={preview}
          />
        </div>
      </div>
    </DemoToastProvider>
  )
}

function sectionTitle(pathname: string, role: DashboardRole) {
  const links = dashboardLinks(role)
  if (pathname.startsWith(links.settings)) return "Settings"
  if (pathname.startsWith(links.notifications)) return "Notifications"
  if (pathname.startsWith("/brands")) return "Brand"
  const section = dashboardNavigation[role].find(
    (item) => item.href !== links.home && pathname.startsWith(item.href)
  )
  return section?.label ?? "Home"
}
