/** Labels and limits used only by the creator screens. */

import { routes } from "@/config/routes"

export const DEMO_TOAST = "Demo only. This will work once connected."

/** Saved on this browser so a refresh keeps the chosen look. */
export const THEME_STORAGE_KEY = "creahive-theme"

export const MESSAGE_MAX = 1000

export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024

export const UPLOAD_ACCEPT = "video/mp4,video/quicktime,video/webm"

export const creatorNav = [
  { href: routes.creator, label: "Home", short: "Home", icon: "home" },
  { href: routes.creatorExplore, label: "Explore", short: "Explore", icon: "explore" },
  { href: routes.creatorCampaigns, label: "My Campaigns", short: "Campaigns", icon: "campaigns" },
  { href: routes.creatorMessages, label: "Messages", short: "Messages", icon: "messages" },
  { href: routes.creatorEarnings, label: "Earnings", short: "Earnings", icon: "earnings" },
  { href: routes.creatorProfile, label: "Profile", short: "Profile", icon: "profile" },
] as const

export const payBands = [
  { id: "any", label: "Any pay" },
  { id: "500-1500", label: "₹500 – ₹1,500" },
  { id: "1500-3000", label: "₹1,500 – ₹3,000" },
  { id: "3000-5000", label: "₹3,000 – ₹5,000" },
] as const

export const deadlineBands = [
  { id: "any", label: "Any deadline" },
  { id: "7", label: "Next 7 days" },
  { id: "30", label: "Next 30 days" },
] as const

export const myCampaignTabs: { id: string; label: string; statuses: string[] }[] = [
  { id: "invited", label: "Invited", statuses: ["invited"] },
  { id: "applied", label: "Applied", statuses: ["applied"] },
  { id: "active", label: "Active", statuses: ["accepted", "submitted", "revision_requested", "approved"] },
  { id: "completed", label: "Completed", statuses: ["paid"] },
  { id: "closed", label: "Declined/Expired", statuses: ["declined", "withdrawn", "expired"] },
]
