/**
 * Fake campaigns, brands, and earnings.
 * Only queries.ts should import this file. Dates are relative so filters keep working.
 */

import { DEFAULT_REVIEW_WINDOW_DAYS } from "@/config/platform-settings"
import type { BrandRecord, CampaignRecord, MembershipRecord, MockCreator } from "@/features/creator/types"

const day = 24 * 60 * 60 * 1000

function isoDays(days: number) {
  return new Date(Date.now() + days * day).toISOString()
}

export const mockCreator: MockCreator = {
  display_name: "Riya S.",
  photo: "",
  bio: "I film short skincare and beauty videos at home, in Hindi and English.",
  city: "Mumbai",
  state: "maharashtra",
  niches: ["beauty", "skincare"],
  languages: ["hindi", "english"],
  content_formats: ["ugc_ad", "testimonial", "tutorial"],
  instagram_followers: 8000,
  starting_price_paise: 150000,
  turnaround_days: 5,
  open_to_barter: false,
  portfolio_links: ["https://example.com/riya-serum", "https://example.com/riya-routine"],
}

export const mockBrands: BrandRecord[] = [
  brand("brand-glow", "Glow Theory", "beauty", "Mumbai", "maharashtra", "growing", 2021, true, "Skincare made for humid Indian weather."),
  brand("brand-millet", "Millet & Co", "food", "Bengaluru", "karnataka", "just_launching", 2024, true, "Snacks from millets and jaggery."),
  brand("brand-strand", "Strand Studio", "haircare", "Delhi", "delhi", "established", 2016, true, "Hair oils and scalp care, bottled in small batches."),
  brand("brand-aurelia", "Aurelia", "jewellery", "Jaipur", "rajasthan", "growing", 2019, true, "Everyday gold-plated jewellery."),
  brand("brand-pixel", "Pixel Pea", "tech", "Pune", "maharashtra", "just_launching", 2025, false, "A budget app for first jobs."),
]

export const mockCampaigns: CampaignRecord[] = [
  campaign("serum", "brand-glow", "Glass skin in 15 seconds", "beauty", ["hindi", "english"], 3000, 250000, 6, -1, "live"),
  campaign("hair-oil", "brand-strand", "Monsoon hair oil demo", "haircare", ["hindi"], 10000, 180000, 16, -2, "live"),
  campaign("chips", "brand-millet", "Jowar chips unboxing", "food", ["hindi"], 1000, 80000, 25, -4, "live"),
  campaign("diwali", "brand-glow", "Diwali kit unboxing", "beauty", ["hindi", "english"], 2000, 300000, 4, -3, "live"),
  campaign("lip", "brand-glow", "Lip tint voiceover", "beauty", ["hindi"], 1000, 150000, 20, -5, "live"),
  campaign("routine", "brand-glow", "AM routine, 3 steps", "skincare", ["hindi", "english"], 4000, 500000, 30, -6, "live"),
  campaign("shade", "brand-glow", "Shade match reel", "beauty", ["hindi"], 2000, 220000, 14, -7, "live"),
  campaign("earrings", "brand-aurelia", "Festive earrings try-on", "jewellery", ["hindi"], 2000, 350000, 10, -8, "live"),
  campaign("app", "brand-pixel", "Budget app in 20 seconds", "tech", ["english"], 0, 50000, 22, -9, "live"),
  campaign("summer", "brand-glow", "Summer serum drop", "beauty", ["hindi"], 2000, 280000, -20, -40, "completed"),
  campaign("salon", "brand-strand", "Salon day testimonial", "haircare", ["hindi"], 5000, 200000, -8, -12, "closed"),
  campaign("tamil", "brand-glow", "Night cream in Tamil", "skincare", ["tamil"], 2000, 220000, -5, -11, "cancelled"),
]

export const mockMemberships: MembershipRecord[] = [
  member("chips", "withdrawn", null, null),
  member("diwali", "invited", null, null),
  member("lip", "applied", "I can film this beside a window in Mumbai.", null),
  member("routine", "accepted", null, null),
  member("shade", "revision_requested", null, "Please film the shade in daylight and say the shade name in the first 3 seconds."),
  member("earrings", "submitted", null, null),
  member("app", "approved", null, null, isoDays(5)),
  member("summer", "paid", null, null),
  member("salon", "declined", null, null),
  member("tamil", "expired", null, null),
]

export const mockMessages: Record<string, { id: string; from: "creator" | "brand"; body: string; sent_at: string }[]> = {
  diwali: [{ id: "m1", from: "brand", body: "We packed a small kit. Film it at home if you join.", sent_at: isoDays(-2) }],
  routine: [
    { id: "m2", from: "brand", body: "Please show the three steps in order.", sent_at: isoDays(-4) },
    { id: "m3", from: "creator", body: "I will film it tomorrow morning.", sent_at: isoDays(-3) },
  ],
  shade: [{ id: "m4", from: "brand", body: "The first cut was indoors. Daylight will help the shade read clearly.", sent_at: isoDays(-1) }],
  earrings: [{ id: "m5", from: "creator", body: "The try-on is uploaded.", sent_at: isoDays(-2) }],
  app: [{ id: "m6", from: "brand", body: "Thanks, this is the cut we needed.", sent_at: isoDays(-1) }],
}

export const mockUnread = new Set(["diwali", "shade"])

export const mockEarnings = [
  { id: "earn-summer", campaignId: "summer", status: "paid" as const, grossPaise: 280000, at: isoDays(-2) },
  { id: "earn-old", campaignId: "past", title: "Office lunch reel", status: "paid" as const, grossPaise: 120000, at: isoDays(-45) },
  { id: "earn-app", campaignId: "app", status: "pending" as const, grossPaise: 50000, at: isoDays(-1) },
]

/**
 * Paid campaigns behind each month of the current year. Amounts are net paise and add up to that month in mockMonthlyNets.
 * December is the Summer serum payout above.
 */
export const mockMonthPayouts = [
  { month: 1, items: [{ brand: "Glow Theory", campaign: "Glass skin in 15 seconds", detail: "Beauty · Paid", netPaise: 90000 }, { brand: "Aurelia", campaign: "Festive earrings try-on", detail: "Jewellery · Paid", netPaise: 60000 }] },
  { month: 2, items: [{ brand: "Glow Theory", campaign: "Lip tint voiceover", detail: "Beauty · Paid", netPaise: 90000 }] },
  { month: 3, items: [{ brand: "Glow Theory", campaign: "AM routine, 3 steps", detail: "Skincare · Paid", netPaise: 120000 }, { brand: "Glow Theory", campaign: "Shade match reel", detail: "Beauty · Paid", netPaise: 80000 }] },
  { month: 4, items: [{ brand: "Strand Studio", campaign: "Monsoon hair oil demo", detail: "Haircare · Paid", netPaise: 110000 }] },
  { month: 5, items: [{ brand: "Glow Theory", campaign: "Diwali kit unboxing", detail: "Beauty · Paid", netPaise: 80000 }, { brand: "Millet & Co", campaign: "Jowar chips unboxing", detail: "Food · Paid", netPaise: 60000 }, { brand: "Glow Theory", campaign: "Lip tint voiceover", detail: "Beauty · Paid", netPaise: 50000 }, { brand: "Glow Theory", campaign: "Glass skin in 15 seconds", detail: "Beauty · Paid", netPaise: 50000 }] },
  { month: 6, items: [{ brand: "Aurelia", campaign: "Festive earrings try-on", detail: "Jewellery · Paid", netPaise: 100000 }, { brand: "Glow Theory", campaign: "Lip tint voiceover", detail: "Beauty · Paid", netPaise: 70000 }] },
  { month: 7, items: [{ brand: "Millet & Co", campaign: "Jowar chips unboxing", detail: "Food · Paid", netPaise: 80000 }] },
  { month: 8, items: [{ brand: "Glow Theory", campaign: "AM routine, 3 steps", detail: "Skincare · Paid", netPaise: 160000 }, { brand: "Glow Theory", campaign: "Glass skin in 15 seconds", detail: "Beauty · Paid", netPaise: 100000 }] },
  { month: 9, items: [{ brand: "Glow Theory", campaign: "Shade match reel", detail: "Beauty · Paid", netPaise: 140000 }] },
  { month: 10, items: [{ brand: "Millet & Co", campaign: "Office lunch reel", detail: "Food · Paid", netPaise: 102000 }] },
  { month: 11, items: [{ brand: "Glow Theory", campaign: "Diwali kit unboxing", detail: "Beauty · Paid", netPaise: 110000 }, { brand: "Strand Studio", campaign: "Monsoon hair oil demo", detail: "Haircare · Paid", netPaise: 80000 }] },
  { month: 12, items: [{ brand: "Glow Theory", campaign: "Summer serum drop", detail: "Beauty · Paid", netPaise: 238000 }] },
]

/** Net paise the creator kept each month, January to December. December 2026 matches the paid row above. */
export const mockMonthlyNets = [
  { year: 2022, months: [20000, 35000, 0, 40000, 55000, 30000, 70000, 45000, 80000, 60000, 90000, 50000] },
  { year: 2023, months: [40000, 25000, 60000, 80000, 45000, 90000, 70000, 110000, 85000, 95000, 120000, 100000] },
  { year: 2024, months: [45000, 0, 90000, 120000, 80000, 150000, 60000, 200000, 110000, 175000, 95000, 220000] },
  { year: 2025, months: [100000, 80000, 140000, 90000, 210000, 160000, 70000, 250000, 180000, 120000, 300000, 190000] },
  { year: 2026, months: [150000, 90000, 200000, 110000, 240000, 170000, 80000, 260000, 140000, 102000, 190000, 238000] },
]

export const mockNotifications = [
  { id: "n1", campaignId: "shade", title: "Revision requested", body: "Glow Theory asked for a new version of Shade match reel.", unread: true, at: isoDays(-1) },
  { id: "n2", campaignId: "diwali", title: "New invite", body: "Glow Theory invited you to Diwali kit unboxing.", unread: true, at: isoDays(-2) },
  { id: "n3", campaignId: "app", title: "Video approved", body: "Pixel Pea approved Budget app in 20 seconds.", unread: false, at: isoDays(-3) },
  { id: "n4", campaignId: "summer", title: "Payout sent", body: "Summer serum drop was paid to your account.", unread: false, at: isoDays(-2) },
  { id: "n5", campaignId: "lip", title: "Application sent", body: "Your note for Lip tint voiceover is with the brand.", unread: false, at: isoDays(-5) },
]

function brand(
  userId: string,
  name: string,
  category: string,
  city: string,
  state: string,
  stage: string,
  year: number,
  ships: boolean,
  description: string,
): BrandRecord {
  return {
    user_id: userId,
    brand_name: name,
    description,
    category,
    city,
    state,
    brand_stage: stage,
    founded_year: year,
    ships_products: ships,
    preferred_languages: ["hindi", "english"],
  }
}

function campaign(
  id: string,
  brandId: string,
  title: string,
  niche: string,
  languages: string[],
  minFollowers: number,
  payPaise: number,
  deadlineDays: number,
  createdDays: number,
  status: CampaignRecord["status"],
): CampaignRecord {
  const created = isoDays(createdDays)
  return {
    id,
    brand_id: brandId,
    title,
    brief: `${title}. Film it at home in natural light, with the product name spoken once.`,
    deliverables: "One vertical video, 15 to 30 seconds, plus a cover still.",
    dos_and_donts: "Do show the pack clearly. Do not add another brand's product in frame.",
    usage_rights: payPaise >= 300000 ? "organic_and_ads" : "organic_only",
    product_provided: brandId !== "brand-pixel",
    pay_per_creator_paise: payPaise,
    spots_total: 5,
    spots_held: 2,
    min_followers: minFollowers,
    required_niches: [niche],
    required_languages: languages,
    apply_deadline: isoDays(deadlineDays),
    content_due_days: 7,
    revision_rounds: 2,
    review_window_days: DEFAULT_REVIEW_WINDOW_DAYS,
    status,
    funded_at: status === "live" || status === "completed" ? isoDays(createdDays - 1) : null,
    created_at: created,
    updated_at: created,
  }
}

function member(
  campaignId: string,
  status: MembershipRecord["status"],
  note: string | null,
  feedback: string | null,
  releaseAt: string | null = null,
): MembershipRecord {
  const changed = isoDays(-2)
  const agreed = status === "applied" || status === "invited" || status === "withdrawn" || status === "expired" || status === "declined"
  return {
    id: `row-${campaignId}`,
    campaign_id: campaignId,
    creator_id: "creator-riya",
    status,
    note,
    agreed_pay_paise: agreed ? null : payFor(campaignId),
    applied_at: status === "invited" ? null : isoDays(-6),
    accepted_at: agreed ? null : isoDays(-4),
    status_changed_at: changed,
    revision_feedback: feedback,
    expected_release_at: releaseAt,
    created_at: isoDays(-6),
    updated_at: changed,
  }
}

function payFor(campaignId: string) {
  return mockCampaigns.find((item) => item.id === campaignId)?.pay_per_creator_paise ?? 0
}
