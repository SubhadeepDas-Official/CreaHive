import { routes } from "@/config/routes"

/** Closing banner and footer labels from the design. */

export const closingLinks = [
  [
    { label: "Services", href: routes.howItWorks },
    { label: "Blog", href: routes.home },
    { label: "Portfolio", href: routes.gallery },
  ],
  [
    { label: "Jobs", href: routes.joinCreator },
    { label: "Help centre", href: routes.faq },
  ],
  [
    { label: "About us", href: routes.home },
    { label: "Contact", href: routes.faq },
  ],
] as const

export const closingBanner = {
  titleLead: "Ready to create, collaborate",
  titleRest: "and grow with CreaHive?",
  body: "Launch a campaign or join as a creator and get started in minutes.",
  campaign: "Start a Campaign",
  campaignHref: routes.forBrands,
  creator: "Become a Creator",
  creatorHref: routes.joinCreator,
} as const
