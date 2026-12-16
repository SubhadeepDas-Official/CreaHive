/**
 * Mock stand-in for the database function is_creator_eligible.
 * The real check stays in Postgres. This copy exists so the demo can explain a rejection.
 */

type CampaignRequirements = { min_followers: number; required_niches: string[]; required_languages: string[] }
type CreatorRequirements = { instagram_followers: number; niches: string[]; languages: string[] }

export function eligibilityReason(campaign: CampaignRequirements, creator: CreatorRequirements) {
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

export function matchScore(campaign: CampaignRequirements, creator: CreatorRequirements) {
  const niches = campaign.required_niches.filter((id) => creator.niches.includes(id)).length
  const languages = campaign.required_languages.filter((id) => creator.languages.includes(id)).length
  return niches + languages
}
