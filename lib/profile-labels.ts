/** Shared labels for campaign cards. Option text comes from the profile lists. */

import {
  brandStageOptions,
  categoryOptions,
  contentFormatOptions,
  indianStateOptions,
  languageOptions,
  nicheOptions,
  usageRightsOptions,
} from "@/config/profile-options"
import { formatFollowerCount } from "@/lib/format"
import { optionLabel } from "@/lib/option-schema"


export function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase()
}

export function spotsLeft(campaign: { spots_total: number; spots_held: number }) {
  const left = Math.max(campaign.spots_total - campaign.spots_held, 0)
  return left === 1 ? "1 spot left" : `${left} spots left`
}

export function nicheLabels(ids: string[]) {
  return ids.map((id) => optionLabel(nicheOptions, id))
}

export function languageLabels(ids: string[]) {
  return ids.map((id) => optionLabel(languageOptions, id))
}

export function usageLabel(id: string) {
  return optionLabel(usageRightsOptions, id)
}

export function categoryLabel(id: string) {
  return optionLabel(categoryOptions, id)
}

export function stageLabel(id: string) {
  return optionLabel(brandStageOptions, id)
}

export function stateLabel(id: string) {
  return optionLabel(indianStateOptions, id)
}

export function formatLabel(id: string) {
  return optionLabel(contentFormatOptions, id)
}

export function requirementLines(campaign: { min_followers: number; required_niches: string[]; required_languages: string[]; product_provided: boolean; content_due_days: number; revision_rounds: number; review_window_days: number }) {
  return [
    `${formatFollowerCount(campaign.min_followers)}+ followers`,
    `Niches: ${nicheLabels(campaign.required_niches).join(", ")}`,
    `Languages: ${languageLabels(campaign.required_languages).join(", ")}`,
    campaign.product_provided ? "The brand ships the product" : "No product is shipped",
    `Submit within ${campaign.content_due_days} days of acceptance`,
    `${campaign.revision_rounds} revision rounds`,
    `${campaign.review_window_days} days for the brand to review`,
  ]
}
