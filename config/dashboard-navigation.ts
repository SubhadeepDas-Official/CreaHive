/** One navigation definition per role, shared by desktop, mobile, and loading UI. */
import { brandCampaignTabs, brandTaskViews } from "@/features/brand/constants"
import { myCampaignTabs } from "@/features/creator/constants"
import { routes } from "@/config/routes"
import type { DashboardRole } from "@/types/dashboard"

export const THEME_STORAGE_KEY = "creahive-theme"

/** Brand subnavigation reuses canonical status labels and task views. */
export const brandCampaignNavigation = [
  ...brandCampaignTabs,
  ...brandTaskViews,
].map((item) => ({
  id: item.id,
  label: item.label,
  href: routes.brandCampaignView(item.id),
}))

export const brandExploreNavigation = [
  { id: "all", label: "All creators", href: routes.brandExploreView("all") },
  { id: "shortlist", label: "My lists", href: routes.brandExploreView("shortlist") },
] as const

/** Both brand disclosures share their geometry and keyboard behavior. */
export const creatorCampaignNavigation = [
  ...myCampaignTabs.map((item) => ({
    id: item.id,
    label: item.label,
    href: routes.creatorCampaignView(item.id),
  })),
  {
    id: "attention",
    label: "Needs attention",
    href: routes.creatorCampaignView("attention"),
  },
]

export const brandSubmenus = {
  campaigns: { base: routes.brandCampaigns, label: "Campaigns", short: "Campaigns", viewsLabel: "Campaign views", items: brandCampaignNavigation },
  explore: { base: routes.brandExplore, label: "Explore creators", short: "Creators", viewsLabel: "Creator views", items: brandExploreNavigation },
} as const

/** Brand and creator disclosures share one menu component. */
export const sectionMenus = {
  ...brandSubmenus,
  "creator-campaigns": {
    base: routes.creatorCampaigns,
    label: "My Campaigns",
    short: "Campaigns",
    viewsLabel: "Campaign views",
    items: creatorCampaignNavigation,
  },
} as const

export const dashboardNavigation = {
  creator: [
    { href: routes.creator, label: "Home", short: "Home", icon: "home" },
    {
      href: routes.creatorExplore,
      label: "Explore",
      short: "Explore",
      icon: "explore",
    },
    {
      href: routes.creatorCampaigns,
      label: "My Campaigns",
      short: "Campaigns",
      icon: "campaigns",
    },
    {
      href: routes.creatorMessages,
      label: "Messages",
      short: "Messages",
      icon: "messages",
    },
    {
      href: routes.creatorEarnings,
      label: "Earnings",
      short: "Earnings",
      icon: "earnings",
    },
    {
      href: routes.creatorProfile,
      label: "Profile",
      short: "Profile",
      icon: "profile",
    },
  ],
  brand: [
    { href: routes.brand, label: "Home", short: "Home", icon: "home" },
    {
      href: routes.brandCampaigns,
      label: "Campaigns",
      short: "Campaigns",
      icon: "campaigns",
    },
    {
      href: routes.brandExplore,
      label: "Explore creators",
      short: "Creators",
      icon: "explore",
    },
    {
      href: routes.brandMessages,
      label: "Messages",
      short: "Messages",
      icon: "messages",
    },
    {
      href: routes.brandPayments,
      label: "Payments",
      short: "Payments",
      icon: "earnings",
    },
    {
      href: routes.brandAnalytics,
      label: "Analytics",
      short: "Analytics",
      icon: "analytics",
    },
    {
      href: routes.brandAccountProfile,
      label: "Profile",
      short: "Profile",
      icon: "profile",
    },
  ],
} as const

export function dashboardLinks(role: DashboardRole) {
  return {
    home: role === "brand" ? routes.brand : routes.creator,
    settings: role === "brand" ? routes.brandSettings : routes.creatorSettings,
    notifications:
      role === "brand"
        ? routes.brandNotifications
        : routes.creatorNotifications,
    profile:
      role === "brand" ? routes.brandAccountProfile : routes.creatorProfile,
  }
}

export const MESSAGE_MAX = 1000
