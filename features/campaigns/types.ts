/** Shared campaign record used by mock creator and brand queries. */
import type { CampaignStatus } from "@/features/campaigns/campaign-status"

export type CampaignRecord = {
  id: string
  brand_id: string
  title: string
  brief: string
  deliverables: string
  dos_and_donts: string | null
  usage_rights: "organic_only" | "organic_and_ads"
  product_provided: boolean
  pay_per_creator_paise: number
  spots_total: number
  /** Not a database column. Counts applications that hold a spot. */
  spots_held: number
  min_followers: number
  required_niches: string[]
  required_languages: string[]
  apply_deadline: string
  content_due_days: number
  revision_rounds: number
  review_window_days: number
  status: CampaignStatus
  funded_at: string | null
  created_at: string
  updated_at: string
}

