"use client"

/** Shared appearance for the initial loader and the authenticated creator shell. */
import type { CSSProperties, ReactNode } from "react"
import { useDashboardTheme } from "@/components/layout/use-dashboard-theme"

/** Mount above Suspense so appearance is available while authentication is pending. */
export function DashboardThemeSurface({ children }: { children: ReactNode }) {
  const { theme, backdrop } = useDashboardTheme()
  const style = {
    "--creator-backdrop": backdrop,
    "--creator-skeleton-fill":
      theme === "light" ? "#c9c2d3" : "rgb(255 255 255 / 0.1)",
    backgroundColor: backdrop,
  } as CSSProperties
  return (
    <div data-theme={theme} style={style}>
      <style>{`
        html,body{background:${backdrop};color-scheme:${theme};overscroll-behavior:none}
        /* Minimal frost keeps the starfield visible through dark dashboard cards. */
        [data-theme="dark"] .dashboard-glass {
          background-color: rgb(255 255 255 / 0.04);
          -webkit-backdrop-filter: blur(0.6px);
          backdrop-filter: blur(0.6px);
        }
        [data-theme="dark"] .dashboard-ink {
          background-color: rgb(9 9 11 / 0.2);
          -webkit-backdrop-filter: blur(0.6px);
          backdrop-filter: blur(0.6px);
        }
      `}</style>
      {children}
    </div>
  )
}
