/** Turns campaign rows into the cards and the brief page. */

import { routes } from "@/config/routes"
import { campaignCreatorStatusLabels } from "@/features/campaigns/campaign-status"
import { eligibilityReason, matchScore } from "@/lib/campaign-eligibility"
import {
  categoryLabel,
  initials,
  nicheLabels,
  requirementLines,
  spotsLeft,
  stageLabel,
  usageLabel,
} from "@/lib/profile-labels"
import { creatorTone } from "@/features/creator/status-tone"
import type {
  BrandRecord,
  CampaignDetail,
  CampaignRecord,
  ExploreBrand,
  ExploreCampaign,
  MembershipRecord,
  MockCreator,
  MyCampaign,
} from "@/features/creator/types"
import { formatKolkataDate } from "@/lib/format"
import { formatPaise } from "@/lib/money"

export function mapExploreCampaigns(
  campaigns: CampaignRecord[],
  brands: BrandRecord[],
  memberships: MembershipRecord[],
  creator: MockCreator,
): ExploreCampaign[] {
  return campaigns.map((campaign) => {
    const brand = findBrand(brands, campaign.brand_id)
    const membership = findMembership(memberships, campaign.id)
    const reason = eligibilityReason(campaign, creator)
    return {
      id: campaign.id,
      href: routes.creatorCampaign(campaign.id),
      title: campaign.title,
      brandName: brand.brand_name,
      initials: initials(brand.brand_name),
      payLabel: `${formatPaise(campaign.pay_per_creator_paise)} per creator`,
      payPaise: campaign.pay_per_creator_paise,
      spotsLabel: spotsLeft(campaign),
      deadlineLabel: formatKolkataDate(campaign.apply_deadline),
      deadlineAt: campaign.apply_deadline,
      createdAt: campaign.created_at,
      nicheIds: campaign.required_niches,
      nicheLabels: nicheLabels(campaign.required_niches),
      languageIds: campaign.required_languages,
      productProvided: campaign.product_provided,
      eligible: reason === null,
      reason,
      hasMembership: Boolean(membership),
      statusLabel: membership ? campaignCreatorStatusLabels[membership.status] : undefined,
      tone: membership ? creatorTone(membership.status) : undefined,
      matchScore: matchScore(campaign, creator),
    }
  })
}

export function mapExploreBrands(brands: BrandRecord[]): ExploreBrand[] {
  return brands.map((brand) => ({
    id: brand.user_id,
    href: routes.brandProfile(brand.user_id),
    name: brand.brand_name,
    initials: initials(brand.brand_name),
    categoryId: brand.category,
    categoryLabel: categoryLabel(brand.category),
    stateId: brand.state,
    city: brand.city,
    stageId: brand.brand_stage,
    stageLabel: stageLabel(brand.brand_stage),
    description: brand.description,
  }))
}

export function mapCampaignDetail(
  campaign: CampaignRecord,
  brands: BrandRecord[],
  memberships: MembershipRecord[],
  creator: MockCreator,
): CampaignDetail {
  const brand = findBrand(brands, campaign.brand_id)
  const membership = findMembership(memberships, campaign.id)
  const reason = eligibilityReason(campaign, creator)
  return {
    id: campaign.id,
    title: campaign.title,
    brandName: brand.brand_name,
    brandHref: routes.brandProfile(brand.user_id),
    initials: initials(brand.brand_name),
    city: brand.city,
    categoryLabel: categoryLabel(brand.category),
    stageLabel: stageLabel(brand.brand_stage),
    description: brand.description,
    brief: campaign.brief,
    deliverables: campaign.deliverables,
    dos: campaign.dos_and_donts,
    usageLabel: usageLabel(campaign.usage_rights),
    payLabel: `${formatPaise(campaign.pay_per_creator_paise)} per creator`,
    spotsLabel: spotsLeft(campaign),
    deadlineLabel: formatKolkataDate(campaign.apply_deadline),
    productLabel: campaign.product_provided ? "Product provided" : "No product shipped",
    requirements: requirementLines(campaign),
    apply: applyState(membership, reason),
  }
}

export function mapMyCampaigns(
  campaigns: CampaignRecord[],
  brands: BrandRecord[],
  memberships: MembershipRecord[],
): MyCampaign[] {
  return memberships.flatMap((membership) => {
    const campaign = campaigns.find((item) => item.id === membership.campaign_id)
    if (!campaign) return []
    const brand = findBrand(brands, campaign.brand_id)
    const pay = membership.agreed_pay_paise ?? campaign.pay_per_creator_paise
    return [
      {
        id: campaign.id,
        href: routes.creatorWorkspace(campaign.id),
        title: campaign.title,
        brandName: brand.brand_name,
        status: membership.status,
        statusLabel: campaignCreatorStatusLabels[membership.status],
        tone: creatorTone(membership.status),
        payLabel: formatPaise(pay),
        deadlineLabel: formatKolkataDate(campaign.apply_deadline),
      },
    ]
  })
}

function applyState(membership: MembershipRecord | undefined, reason: string | null): CampaignDetail["apply"] {
  if (!membership) return { kind: "apply", eligible: reason === null, reason }
  if (membership.status === "invited") return { kind: "invited" }
  if (membership.status === "applied") return { kind: "applied", note: membership.note }
  return {
    kind: "member",
    statusLabel: campaignCreatorStatusLabels[membership.status],
    workspaceHref: routes.creatorWorkspace(membership.campaign_id),
  }
}

function findBrand(brands: BrandRecord[], id: string): BrandRecord {
  return brands.find((item) => item.user_id === id) ?? {
    user_id: id,
    brand_name: "Brand",
    description: "",
    category: "",
    city: "",
    state: "",
    brand_stage: "",
    founded_year: 0,
    ships_products: false,
    preferred_languages: [],
  }
}

function findMembership(memberships: MembershipRecord[], campaignId: string) {
  return memberships.find((item) => item.campaign_id === campaignId)
}
