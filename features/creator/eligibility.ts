/**
 * Mock stand-in for the database function is_creator_eligible.
 * The real check stays in Postgres. This copy exists so the demo can explain a rejection.
 */

import type { CampaignRecord, MockCreator } from "@/features/creator/types"

export function eligibilityReason(campaign: CampaignRecord, creator: MockCreator) {
  if (creator.instagram_followers < campaign.min_followers) return followerReason(campaign.min_followers)
  const niche = campaign.required_niches.some((id) => creator.niches.includes(id))
  if (!niche) return "Your niches do not match this campaign."
  const language = campaign.required_languages.some((id) => creator.languages.includes(id))
  if (!language) return "Your languages do not match this campaign."
  return null
}

function followerReason(min: number) {
  if (min >= 1000 && min % 1000 === 0) return `This campaign needs ${min / 1000}k+ followers`
  return `This campaign needs ${min}+ followers`
}

export function matchScore(campaign: CampaignRecord, creator: MockCreator) {
  const niches = campaign.required_niches.filter((id) => creator.niches.includes(id)).length
  const languages = campaign.required_languages.filter((id) => creator.languages.includes(id)).length
  return niches + languages
}
