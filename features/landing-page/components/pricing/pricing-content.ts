/**
 * Copy and campaign prices for the pricing section.
 * Amounts are display rupees from the design, not stored paise.
 */

import { formatRupees } from "@/lib/money"

export const PRICING_ANNUAL_RATE = 0.9

export const pricingPlans = [
  {
    id: "starter",
    name: "Starter Bundle",
    summary: "Perfect for one-off campaigns and small brands.",
    monthlyRupees: 49_000,
    includedLabel: "What's included:",
    items: [
      "Collaborate with up to 3 creators",
      "Up to 5 content deliverables",
      "Campaign setup & creator matching",
      "Basic performance report",
    ],
    cta: "Get Starter Bundle",
  },
  {
    id: "growth",
    name: "Growth Bundle",
    summary: "Scale your brand with a multi-creator campaign.",
    monthlyRupees: 119_000,
    includedLabel: "Includes everything in Starter, plus:",
    items: [
      "Collaborate with up to 10 creators",
      "Up to 20 content deliverables",
      "Advanced campaign management",
      "Detailed performance analytics & ROI",
    ],
    cta: "Get Growth Bundle",
    popular: true,
  },
] as const

/** Indian grouping, for example ₹1,19,000. Same formatter as the rest of the app. */
export function formatCampaignRupees(rupees: number) {
  return formatRupees(rupees)
}

/** Monthly price, or 10% less when the annual switch is on. */
export function campaignPrice(monthlyRupees: number, isAnnual: boolean) {
  const rupees = isAnnual ? Math.round(monthlyRupees * PRICING_ANNUAL_RATE) : monthlyRupees
  return formatCampaignRupees(rupees)
}
