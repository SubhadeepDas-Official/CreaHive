/** Form defaults reuse platform settings; stored UTC dates are edited as IST wall time. */
import {
  DEFAULT_REVIEW_WINDOW_DAYS,
  MIN_PAY_PER_CREATOR_PAISE,
} from "@/config/platform-settings"
import { toKolkataInput } from "@/lib/format"
import { languageOptions, nicheOptions } from "@/config/profile-options"
import { selectedIds } from "@/lib/option-schema"
import type { CampaignRecord } from "@/features/campaigns/types"
import type { CreateCampaignInput } from "@/features/campaigns/campaign-schema"

export function campaignFormValues(
  now: string,
  campaign?: CampaignRecord
): CreateCampaignInput {
  return {
    title: campaign?.title ?? "",
    brief: campaign?.brief ?? "",
    deliverables: campaign?.deliverables ?? "",
    dos_and_donts: campaign?.dos_and_donts ?? "",
    usage_rights: campaign?.usage_rights ?? "organic_only",
    product_provided: campaign?.product_provided ?? false,
    spots_total: campaign?.spots_total ?? 1,
    pay_per_creator_rupees:
      (campaign?.pay_per_creator_paise ?? MIN_PAY_PER_CREATOR_PAISE) / 100,
    min_followers: campaign?.min_followers ?? 0,
    required_niches: selectedIds(nicheOptions, campaign?.required_niches ?? []),
    required_languages: selectedIds(
      languageOptions,
      campaign?.required_languages ?? []
    ),
    apply_deadline: toKolkataInput(
      campaign?.apply_deadline ??
        new Date(Date.parse(now) + 7 * 86_400_000).toISOString()
    ),
    content_due_days: campaign?.content_due_days ?? 7,
    revision_rounds: campaign?.revision_rounds ?? 1,
    review_window_days:
      campaign?.review_window_days ?? DEFAULT_REVIEW_WINDOW_DAYS,
  }
}
