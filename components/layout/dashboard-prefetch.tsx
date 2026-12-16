"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  brandCampaignNavigation,
  brandExploreNavigation,
  dashboardLinks,
  dashboardNavigation,
} from "@/config/dashboard-navigation"
import { routes } from "@/config/routes"
import type { DashboardRole } from "@/types/dashboard"

/** Warm brand destinations even when their menu or mobile tab is offscreen. */
export function DashboardPrefetch({
  role,
  preview,
}: {
  role: DashboardRole
  preview: boolean
}) {
  const router = useRouter()
  useEffect(() => {
    // Next intentionally disables its prefetch cache in development.
    if (role !== "brand" || process.env.NODE_ENV === "development") return
    const links = dashboardLinks(role)
    const targets = [
      ...new Set([
        ...dashboardNavigation[role].map((item) => item.href),
        ...brandCampaignNavigation.map((item) => item.href),
        ...brandExploreNavigation.map((item) => item.href),
        links.notifications,
        links.settings,
        routes.brandCampaignNew,
      ]),
    ]
    let index = 0
    // Space out background work so the initial page remains responsive.
    const timer = window.setInterval(() => {
      const path = targets[index++]
      if (!path) {
        window.clearInterval(timer)
        return
      }
      router.prefetch(
        preview ? path.replace(/^\/brand/, "/preview/brand") : path
      )
      if (index === targets.length) window.clearInterval(timer)
    }, 150)
    return () => window.clearInterval(timer)
  }, [router, role, preview])
  return null
}
