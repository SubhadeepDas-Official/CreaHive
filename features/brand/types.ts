/** Brand mock view models reuse the campaign records and status types. */
import type { CampaignRecord } from "@/features/campaigns/types"
import type {
  CampaignCreatorStatus,
  CampaignStatus,
} from "@/features/campaigns/campaign-status"
import type { BrandRecord, MockCreator } from "@/features/creator/types"
import type { CreateCampaignInput } from "@/features/campaigns/campaign-schema"

export type CampaignFieldsProps = {
  values: CreateCampaignInput
  errors: Record<string, string>
  setField: <K extends keyof CreateCampaignInput>(
    key: K,
    value: CreateCampaignInput[K]
  ) => void
  /** Shows the platform fee summary only while Creahive is taking payment. */
  paymentsEnabled?: boolean
}

export type BrandUIState = {
  saved: string[]
  lists: CreatorList[]
  archivedLists: CreatorList[]
  storageReady: boolean
  storageError: string | null
  createList: (draft: CreatorListDraft, creatorIds?: string[]) => CreatorListResult
  updateList: (id: string, draft: CreatorListDraft) => string | null
  archiveList: (id: string, archived: boolean) => void
  deleteList: (id: string) => void
  setCreatorLists: (id: string, selectedLists: string[]) => void
  removeFromList: (creatorId: string, listId: string) => void
  removeCreatorsFromList: (creatorIds: string[], listId: string) => void
  addCreatorsToList: (creatorIds: string[], listId: string) => void
  href: (path: string) => string
}

export type BrandCreator = MockCreator & { id: string; photo: string }
export type BrandMembership = {
  id: string
  campaignId: string
  creatorId: string
  status: CampaignCreatorStatus
  note: string
  agreedPayPaise: number
  revisionsUsed: number
  submittedAt: string | null
  reviewDeadline: string | null
  deliveredDays: number | null
  deliveryNote?: string | null
  deliveryPath?: string | null
  paymentMarkedAt?: string | null
}
export type BrandConversation = {
  id: string
  campaignId: string
  creatorId: string
  unread: number
  messages: {
    id: string
    from: "creator" | "brand"
    body: string
    at: string
  }[]
}
export type BrandTransaction = {
  id: string
  campaignId: string
  creatorId: string | null
  kind: "funding" | "payout"
  status: CampaignStatus | CampaignCreatorStatus
  grossPaise: number
  feePaise: number
  netPaise: number
  at: string
  reference?: string
}
export type BrandNotice = {
  id: string
  href: string
  campaignId: string
  title: string
  body: string
  at: string
  unread: boolean
}
export type BrandMockData = {
  brand: BrandRecord
  campaigns: CampaignRecord[]
  creators: BrandCreator[]
  memberships: BrandMembership[]
  conversations: BrandConversation[]
  groupConversations: BrandGroupConversation[]
  transactions: BrandTransaction[]
  notifications: BrandNotice[]
  shortlist: string[]
}
export type AccountPrefs = {
  campaign_updates: boolean
  messages: boolean
  payouts: boolean
}
export type BrandBillingDetails = { company: string; gst: string; address: string }
export type BrandData = BrandMockData & {
  now: string
  billing: BrandBillingDetails | null
  notificationPrefs: AccountPrefs
  /** False while brands pay creators directly and Creahive does not take a fee. */
  paymentsEnabled: boolean
}
export type BrandScreen =
  | "home"
  | "campaigns"
  | "explore"
  | "messages"
  | "payments"
  | "analytics"
  | "profile"
  | "notifications"
  | "settings"
  | "new"
  | "workspace"
  | "edit"

/** Twelve integer-paise totals, January through December, for one IST year. */
export type BrandSpendingYear = {
  year: number
  monthsPaise: number[]
  totalPaise: number
}

/** Dashboard-only groupings reuse the existing membership statuses. */
export type BrandPendingStage = "ready" | "review" | "progress"
export type BrandPendingCampaign = {
  campaign: CampaignRecord
  items: { membership: BrandMembership; creatorName: string; city: string }[]
  totalPaise: number
}
export type BrandPendingSection = {
  id: BrandPendingStage
  label: string
  title: string
  nextStep: string
  groups: BrandPendingCampaign[]
  count: number
  totalPaise: number
}

/** Server-only page composition data; routes import only the screen they render. */
export type BrandPageContext = {
  data: BrandData
  campaign?: CampaignRecord
  initialTab: string
  initialListId?: string
  campaignView?: { id: string; label: string; href: string }
  /** False only on the development preview, which must not create real campaigns. */
  accountBacked: boolean
}

/** Minimum records needed for campaign lists, actions and navigation counts. */
export type BrandCampaignViewData = Pick<
  BrandData,
  "campaigns" | "memberships" | "creators"
>

/** Discovery criteria and ordering are independent UI state. Amount inputs use rupees. */
export type CreatorFilters = {
  query: string
  followersMin: string
  followersMax: string
  niche: string
  language: string
  state: string
  city: string
  priceMin: string
  priceMax: string
  turnaround: string
}
export type CreatorSort = "followers-desc" | "followers-asc" | "price-asc"

/** Browser-persisted campaign planning, separate from funded campaign records. */
export type CreatorList = {
  id: string
  name: string
  details: string
  budgetPaise: number | null
  launchMonth: string
  creatorIds: string[]
  createdAt: string | null
  updatedAt: string | null
  archivedAt: string | null
}
export type CreatorListDraft = { name: string; details: string; budgetRupees: string; launchMonth: string }
export type CreatorListSnapshot = { lists: CreatorList[]; ready: boolean; error: string | null }
export type CreatorListResult = { id?: string; error?: string }

/** UI-only campaign groups and direct conversations share one inbox model. */
export type BrandGroupConversation = {
  campaignId: string
  unread: number
  onlineCount: number
  messages: (Omit<import("@/types/messaging").ChatMessage, "when" | "sender"> & {
    creatorId?: string
    at: string
  })[]
}
export type BrandInboxConversation = import("@/features/chat/types").InboxPreferences & {
  id: string
  kind: "group" | "private"
  title: string
  campaignId: string | null
  campaignTitle: string
  creatorId?: string
  photo?: string
  members: { id: string; name: string; photo?: string; role: "brand" | "creator" }[]
  onlineCount: number | null
  peerOnline?: boolean
  unread: number
  updatedAt: string
  preview: string
  hasAttachments: boolean
  messages: import("@/types/messaging").ChatMessage[]
}
export type BrandInboxFilter = "all" | "groups" | "private" | "unread" | "starred" | "archived"
export type BrandInboxSort = "newest" | "oldest"

export type BrandProfileFields = Omit<
  import("@/features/onboarding/brand-profile-schema").BrandProfileInput,
  "logo_url"
>

export type BrandAccountProfile = {
  profile: BrandProfileFields
  logoUrl: string
  email: string
  emailVerified: boolean
}

export type BrandAccountResult =
  | { ok: true }
  | { ok: false; message: string; needsCode?: boolean }
