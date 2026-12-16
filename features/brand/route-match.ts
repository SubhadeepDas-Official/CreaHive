/** Development preview and loading UI use the same brand screen mapping. */
import type { BrandScreen } from "@/features/brand/types"

export function matchBrandRoute(
  parts: string[]
): { screen: BrandScreen; id?: string } | null {
  if (!parts.length) return { screen: "home" }
  if (parts[0] === "campaigns") {
    if (parts.length === 1) return { screen: "campaigns" }
    if (parts.length === 2)
      return parts[1] === "new"
        ? { screen: "new" }
        : { screen: "workspace", id: parts[1] }
    if (parts.length === 3 && parts[2] === "edit")
      return { screen: "edit", id: parts[1] }
    return null
  }
  const screens: BrandScreen[] = [
    "explore",
    "messages",
    "payments",
    "analytics",
    "profile",
    "notifications",
    "settings",
  ]
  return parts.length === 1 && screens.includes(parts[0] as BrandScreen)
    ? { screen: parts[0] as BrandScreen }
    : null
}
