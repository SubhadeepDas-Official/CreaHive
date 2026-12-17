/** Shared dark appearance for the loader and the signed-in dashboard. */
import type { CSSProperties, ReactNode } from "react"

const backdrop = "#000"

/** Mount above Suspense so the dark background is there while authentication is pending. */
export function DashboardThemeSurface({ children }: { children: ReactNode }) {
  const style = {
    "--creator-backdrop": backdrop,
    "--creator-skeleton-fill": "rgb(255 255 255 / 0.1)",
    backgroundColor: backdrop,
  } as CSSProperties
  return (
    <div data-theme="dark" style={style}>
      <style>{`
        html,body{background:${backdrop};color-scheme:dark;overscroll-behavior:none}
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
