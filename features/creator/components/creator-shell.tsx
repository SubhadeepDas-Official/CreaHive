"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { glassPanel } from "@/components/shared/glass"
import { routes } from "@/config/routes"
import { creatorNav, THEME_STORAGE_KEY } from "@/features/creator/constants"
import { CreatorMenu } from "@/features/creator/components/creator-menu"
import { CreatorNav } from "@/features/creator/components/creator-nav"
import { DemoToastProvider } from "@/features/creator/components/demo-toast"
import type { CreatorShellData } from "@/features/creator/types"

/** Logged-in creator frame: glass sidebar, phone tab bar, and a dark or light background. */

export function CreatorShell({
  shell,
  logout,
  children,
}: {
  shell: CreatorShellData
  logout: () => Promise<void>
  children: React.ReactNode
}) {
  const title = sectionTitle(usePathname())
  const [theme, setTheme] = useState<"dark" | "light">("dark")

  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === "light" || saved === "dark") setTheme(saved)
  }, [])

  function toggleTheme() {
    setTheme((current) => {
      const next = current === "light" ? "dark" : "light"
      window.localStorage.setItem(THEME_STORAGE_KEY, next)
      return next
    })
  }

  const backdrop = theme === "light" ? "#f6f4f0" : "#000"

  return (
    <DemoToastProvider>
      {/* The page behind this shell is white. Paint it the same colour and stop the bounce, or a pull past the top or bottom shows a white strip. */}
      <style>{`html,body{background:${backdrop};color-scheme:${theme};overscroll-behavior:none}`}</style>
      <div
        data-theme={theme}
        className="min-h-dvh overscroll-none bg-black text-white"
        style={{ backgroundColor: backdrop, backgroundImage: "none" }}
      >
        <div className="flex min-h-dvh w-full lg:gap-8 lg:py-4 lg:pr-5 lg:pl-5">
          <aside className={`sticky top-4 hidden h-[calc(100dvh-2rem)] w-60 shrink-0 flex-col justify-between p-4 lg:flex ${glassPanel}`}>
            <div>
              <div className="mb-6 flex items-center gap-2 px-1">
                <Image src="/marketing/brand-mark.png" alt="" width={28} height={28} className={theme === "dark" ? "invert" : undefined} />
                <span className="text-lg font-extrabold tracking-tight">CreaHive</span>
              </div>
              <CreatorNav layout="side" messageUnread={shell.messageUnread} />
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-3 py-2">
              <span className="grid size-9 place-items-center rounded-full bg-hive-lime text-xs font-semibold text-zinc-950">
                {shell.initials}
              </span>
              <span>
                <span className="block text-sm font-semibold">{shell.name}</span>
                <span className="block text-xs text-white/60">Creator</span>
              </span>
            </div>
          </aside>
          <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
            <header className="creator-topbar sticky top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 backdrop-blur-xl">
              <span className="text-base font-extrabold tracking-tight lg:hidden">CreaHive</span>
              <span className="hidden text-sm text-white/70 lg:block">{title}</span>
              <CreatorMenu
                name={shell.name}
                initials={shell.initials}
                unread={shell.notificationUnread}
                logout={logout}
                theme={theme}
                onToggleTheme={toggleTheme}
              />
            </header>
            <div className="flex-1 px-4 py-4 lg:px-0">{children}</div>
          </div>
        </div>
        <div className="creator-tabbar fixed inset-x-0 bottom-0 z-20 border-t px-1 py-1 backdrop-blur-xl lg:hidden">
          <CreatorNav layout="bottom" messageUnread={shell.messageUnread} />
        </div>
      </div>
    </DemoToastProvider>
  )
}

function sectionTitle(pathname: string) {
  if (pathname.startsWith(routes.creatorSettings)) return "Settings"
  if (pathname.startsWith(routes.creatorNotifications)) return "Notifications"
  if (pathname.startsWith("/brands")) return "Brand"
  const section = creatorNav.find((item) => item.href !== routes.creator && pathname.startsWith(item.href))
  return section?.label ?? "Home"
}
