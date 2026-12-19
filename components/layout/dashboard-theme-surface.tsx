/** Page wash behind the neo-brutal dashboards. Auth stays pure white. */
import type { CSSProperties, ReactNode } from "react"

const pureWhite = "#ffffff"

/** Off-white page behind every creator and brand screen. */
export const dashboardOffWhite = "#f6f4f0"

/** Mount above Suspense so the page color is there while authentication is pending. */
export function DashboardThemeSurface({
  children,
  backdrop = pureWhite,
}: {
  children: ReactNode
  backdrop?: string
}) {
  const style = {
    "--creator-backdrop": backdrop,
    "--creator-skeleton-fill": "#e4e4e7",
    backgroundColor: backdrop,
    color: "#171717",
  } as CSSProperties
  return (
    <div data-theme="brutal" style={style}>
      <style>{`
        html,body{background:${backdrop};color-scheme:light;overscroll-behavior:none}
      `}</style>
      {children}
    </div>
  )
}
