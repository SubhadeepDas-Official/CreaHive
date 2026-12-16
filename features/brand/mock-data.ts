/** Fictional brand workspace fixtures. No account or database data is read here. */
import { DEFAULT_REVIEW_WINDOW_DAYS } from "@/config/platform-settings"
import { campaignFunding } from "@/lib/platform-fees"
import type { CampaignRecord } from "@/features/campaigns/types"
import {
  campaignSpotStatuses,
  type CampaignStatus,
  type CampaignCreatorStatus,
} from "@/features/campaigns/campaign-status"
import type {
  BrandCreator,
  BrandMembership,
  BrandMockData,
  BrandGroupConversation,
} from "@/features/brand/types"

const day = 86_400_000
const date = (days: number) => new Date(Date.now() + days * day).toISOString()

function campaign(
  id: string,
  title: string,
  status: CampaignStatus,
  pay: number,
  spots: number,
  held: number,
  age: number
): CampaignRecord {
  return {
    id,
    title,
    status,
    brand_id: "brand-glow",
    brief: `Show how ${title.toLowerCase()} fits into a real daily routine. Film in natural light and speak clearly.`,
    deliverables:
      "One vertical video (20–30 seconds), a cover still, and two raw product shots.",
    dos_and_donts:
      "Show the product label. Do not make medical claims or feature competing brands.",
    usage_rights: "organic_and_ads",
    product_provided: true,
    pay_per_creator_paise: pay * 100,
    spots_total: spots,
    spots_held: held,
    min_followers: 3000,
    required_niches: ["beauty", "skincare"],
    required_languages: ["hindi", "english"],
    apply_deadline: date(
      status === "live"
        ? 8
        : status === "completed"
          ? -30
          : status === "closed"
            ? -7
            : status === "cancelled"
              ? -10
              : 15
    ),
    content_due_days: 7,
    revision_rounds: 2,
    review_window_days: DEFAULT_REVIEW_WINDOW_DAYS,
    funded_at: ["live", "closed", "completed"].includes(status)
      ? date(-age + 1)
      : null,
    created_at: date(-age),
    updated_at: date(-1),
  }
}

const campaigns = [
  campaign("summer-glow", "Summer glow routine", "draft", 1500, 4, 0, 1),
  campaign(
    "festive-kit",
    "Festive skincare kit",
    "awaiting_funding",
    2500,
    5,
    0,
    3
  ),
  campaign("daily-serum", "Everyday serum stories", "live", 2000, 8, 5, 12),
  campaign("winter-care", "Winter care essentials", "closed", 3000, 2, 2, 28),
  campaign("diwali-glow", "Diwali glow diaries", "completed", 3500, 3, 3, 45),
  campaign("travel-minis", "Travel minis unboxing", "cancelled", 500, 4, 0, 20),
]

const people = [
  ["Ananya Sharma", "Mumbai", "maharashtra"],
  ["Arjun Mehta", "Pune", "maharashtra"],
  ["Ishita Roy", "Kolkata", "west_bengal"],
  ["Kavya Nair", "Kochi", "kerala"],
  ["Rohan Kapoor", "Delhi", "delhi"],
  ["Meera Iyer", "Chennai", "tamil_nadu"],
  ["Zoya Khan", "Hyderabad", "telangana"],
  ["Dev Patel", "Ahmedabad", "gujarat"],
  ["Sana Ali", "Lucknow", "uttar_pradesh"],
  ["Neha Singh", "Jaipur", "rajasthan"],
  ["Aditi Rao", "Bengaluru", "karnataka"],
  ["Kabir Das", "Bhubaneswar", "odisha"],
  ["Priya Menon", "Thiruvananthapuram", "kerala"],
  ["Nikhil Verma", "Indore", "madhya_pradesh"],
  ["Tara Dutta", "Guwahati", "assam"],
]
const creators: BrandCreator[] = people.map(([name, city, state], index) => ({
  id: `creator-${index + 1}`,
  display_name: name,
  city,
  state,
  bio: "I make thoughtful, everyday product stories for Indian audiences.",
  photo: "/marketing/creator-tasha.png",
  niches:
    index > 4 && index % 4 === 3
      ? ["fashion", "wellness"]
      : ["beauty", "skincare"],
  languages: index % 3 === 2 ? ["english", "bengali"] : ["hindi", "english"],
  content_formats: ["ugc_ad", "product_demo"],
  instagram_followers: index === 14 ? 1500 : 3200 + index * 2600,
  starting_price_paise: (500 + (index % 10) * 500) * 100,
  turnaround_days: 3 + (index % 6),
  open_to_barter: false,
  portfolio_links: ["https://example.com/portfolio"],
}))

function membership(
  id: string,
  campaignId: string,
  creatorId: string,
  status: CampaignCreatorStatus,
  pay = 200000
): BrandMembership {
  const submitted = [
    "submitted",
    "revision_requested",
    "approved",
    "paid",
  ].includes(status)
  return {
    id,
    campaignId,
    creatorId,
    status,
    note: "I would love to film this as a relatable morning routine, with close-up product shots.",
    agreedPayPaise: pay,
    revisionsUsed: status === "revision_requested" ? 2 : 0,
    submittedAt: submitted ? date(-2) : null,
    reviewDeadline: submitted ? date(3) : null,
    deliveredDays: submitted ? 4 : null,
  }
}
const memberships = [
  ...(
    ["accepted", "submitted", "revision_requested", "approved", "paid"] as const
  ).map((status, index) =>
    membership(`member-${index}`, "daily-serum", `creator-${index + 1}`, status)
  ),
  ...[7, 8, 9].map((index) =>
    membership(
      `application-${index}`,
      "daily-serum",
      `creator-${index}`,
      "applied"
    )
  ),
  membership("invite-6", "daily-serum", "creator-6", "invited"),
  ...[10, 11].map((index) =>
    membership(
      `winter-${index}`,
      "winter-care",
      `creator-${index}`,
      "submitted",
      300000
    )
  ),
  ...[12, 13, 14].map((index) =>
    membership(
      `diwali-${index}`,
      "diwali-glow",
      `creator-${index}`,
      "paid",
      350000
    )
  ),
]

export const mockBrandData: BrandMockData = {
  brand: {
    user_id: "brand-glow",
    brand_name: "Glow Theory",
    description: "Skincare made for humid Indian weather.",
    category: "beauty",
    city: "Mumbai",
    state: "maharashtra",
    brand_stage: "growing",
    founded_year: 2021,
    ships_products: true,
    preferred_languages: ["hindi", "english"],
  },
  campaigns,
  creators,
  memberships,
  shortlist: ["creator-2", "creator-7"],
  groupConversations: campaigns.filter((item) => item.funded_at).map((item, index): BrandGroupConversation => {
    const participants = memberships.filter((member) => member.campaignId === item.id && campaignSpotStatuses.some((status) => status === member.status))
    const at = (minutes: number) => new Date(Date.now() - (minutes + index * 80) * 60_000).toISOString()
    return {
      campaignId: item.id,
      unread: index === 0 ? 3 : 0,
      onlineCount: Math.min(participants.length + 1, index === 0 ? 4 : 2),
      messages: [
        { id: `group-${item.id}-1`, from: "brand", body: `Welcome to ${item.title}! This is our shared space for campaign updates, questions and feedback.`, at: at(125) },
        { id: `group-${item.id}-2`, from: "creator", creatorId: participants[0]?.creatorId, body: "Hi team, I have shared the first content outline. Please take a look and let me know your feedback.", at: at(100), attachment: { kind: "document", name: "content-outline.pdf", size: "2.4 MB", extension: "PDF" } },
        { id: `group-${item.id}-3`, from: "brand", body: "Just reviewed the outline. It looks great! A couple of small suggestions before we start filming:", at: at(75), attachment: { kind: "voice", duration: "1:20" } },
        { id: `group-${item.id}-4`, from: "creator", creatorId: participants[0]?.creatorId, body: "Got it. I will incorporate your suggestions and share the updated version by this evening.", at: at(62), reactions: [{ emoji: "❤️", count: 2 }, { emoji: "👍", count: 1 }, { emoji: "🙌", count: 1 }] },
        { id: `group-${item.id}-5`, from: "creator", creatorId: participants[1]?.creatorId ?? participants[0]?.creatorId, body: "That works for me too. Excited to see everyone's ideas!", at: at(40) },
        { id: `group-${item.id}-6`, from: "brand", body: "Looking forward to seeing the updates!", at: at(12) },
      ],
    }
  }),
  conversations: memberships
    .filter(
      (item) =>
        item.status === "invited" ||
        campaignSpotStatuses.some((status) => status === item.status)
    )
    .map((item, index) => ({
      id: `thread-${item.id}`,
      campaignId: item.campaignId,
      creatorId: item.creatorId,
      unread: index % 2,
      messages: [
        {
          id: `message-${item.id}-1`,
          from: "brand",
          body: "Please keep the story natural and show the product label clearly.",
          at: date(-2),
        },
        {
          id: `message-${item.id}-2`,
          from: "creator",
          body: "Absolutely. I will share the first cut tomorrow.",
          at: date(-1),
        },
      ],
    })),
  transactions: [
    ...campaigns
      .filter((item) => item.funded_at)
      .map((item) => {
        const funds = campaignFunding(
          item.pay_per_creator_paise,
          item.spots_total
        )
        return {
          id: `fund-${item.id}`,
          campaignId: item.id,
          creatorId: null,
          kind: "funding" as const,
          status: item.status,
          grossPaise: funds.totalDue,
          feePaise: funds.platformFee,
          netPaise: funds.creatorPayouts,
          at: item.funded_at ?? item.created_at,
        }
      }),
    ...memberships
      .filter((item) => ["approved", "paid"].includes(item.status))
      .map((item) => ({
        id: `payout-${item.id}`,
        campaignId: item.campaignId,
        creatorId: item.creatorId,
        kind: "payout" as const,
        status: item.status,
        grossPaise: item.agreedPayPaise,
        feePaise: 0,
        netPaise: item.agreedPayPaise,
        at: date(-1),
      })),
  ],
  notifications: [
    {
      id: "notice-1",
      href: "/brand/campaigns/daily-serum",
      campaignId: "daily-serum",
      title: "New applicants",
      body: "Three creators are waiting for your review.",
      at: date(-1),
      unread: true,
    },
    {
      id: "notice-2",
      href: "/brand/campaigns/daily-serum",
      campaignId: "daily-serum",
      title: "A new submission is ready",
      body: "Review the video before the auto-approval deadline.",
      at: date(-1),
      unread: true,
    },
    {
      id: "notice-3",
      href: "/brand/campaigns/festive-kit",
      campaignId: "festive-kit",
      title: "Funding needed",
      body: "Fund this campaign to make it live.",
      at: date(-2),
      unread: false,
    },
  ],
}
