/**
 * The one list of profile choices.
 * Forms, filters, and Zod schemas import this file.
 * The database checks the same ids. Adding an id needs a new migration.
 */

export type ProfileOption = { id: string; label: string }

/** Where a brand may use a creator's video. Declared first so screens can read the labels. */
export const usageRightsOptions = [
  { id: "organic_only", label: "Posted on brand's own pages only" },
  { id: "organic_and_ads", label: "Posted and used in ads" },
] as const satisfies readonly ProfileOption[]

/** Niches for creators and categories for brands. Same list on purpose. */
export const nicheOptions = [
  { id: "beauty", label: "Beauty" },
  { id: "skincare", label: "Skincare" },
  { id: "haircare", label: "Haircare" },
  { id: "fashion", label: "Fashion" },
  { id: "jewellery", label: "Jewellery" },
  { id: "food", label: "Food & drink" },
  { id: "health", label: "Health & fitness" },
  { id: "wellness", label: "Wellness" },
  { id: "tech", label: "Tech & apps" },
  { id: "home", label: "Home & living" },
  { id: "baby", label: "Baby & kids" },
  { id: "finance", label: "Finance" },
  { id: "education", label: "Education" },
  { id: "travel", label: "Travel" },
  { id: "pets", label: "Pets" },
  { id: "auto", label: "Automotive" },
  { id: "gaming", label: "Gaming" },
  { id: "local", label: "Local services" },
] as const satisfies readonly ProfileOption[]

/** Creator content formats and brand content types. Same list. */
export const contentFormatOptions = [
  { id: "ugc_ad", label: "UGC ad" },
  { id: "unboxing", label: "Unboxing" },
  { id: "testimonial", label: "Testimonial" },
  { id: "tutorial", label: "Tutorial" },
  { id: "product_demo", label: "Product demo" },
  { id: "review", label: "Review" },
  { id: "voiceover", label: "Voiceover" },
  { id: "lifestyle", label: "Lifestyle" },
  { id: "before_after", label: "Before / after" },
] as const satisfies readonly ProfileOption[]

/** How far along a brand is. Stored as an id, shown with the label. */
export const brandStageOptions = [
  { id: "just_launching", label: "Just launching" },
  { id: "growing", label: "Growing" },
  { id: "established", label: "Established" },
] as const satisfies readonly ProfileOption[]

/** Budget bands for a campaign. The brand profile does not ask for this. */
export const budgetRangeOptions = [
  { id: "under_5000", label: "Under ₹5,000" },
  { id: "from_5000_to_15000", label: "₹5,000 – ₹15,000" },
  { id: "from_15000_to_50000", label: "₹15,000 – ₹50,000" },
  { id: "from_50000_to_100000", label: "₹50,000 – ₹1,00,000" },
  { id: "above_100000", label: "Above ₹1,00,000" },
] as const satisfies readonly ProfileOption[]

/** English plus the languages in the Eighth Schedule of the Indian Constitution. */
export const languageOptions = [
  { id: "english", label: "English" },
  { id: "assamese", label: "Assamese" },
  { id: "bengali", label: "Bengali" },
  { id: "bodo", label: "Bodo" },
  { id: "dogri", label: "Dogri" },
  { id: "gujarati", label: "Gujarati" },
  { id: "hindi", label: "Hindi" },
  { id: "kannada", label: "Kannada" },
  { id: "kashmiri", label: "Kashmiri" },
  { id: "konkani", label: "Konkani" },
  { id: "maithili", label: "Maithili" },
  { id: "malayalam", label: "Malayalam" },
  { id: "manipuri", label: "Manipuri" },
  { id: "marathi", label: "Marathi" },
  { id: "nepali", label: "Nepali" },
  { id: "odia", label: "Odia" },
  { id: "punjabi", label: "Punjabi" },
  { id: "sanskrit", label: "Sanskrit" },
  { id: "santhali", label: "Santhali" },
  { id: "sindhi", label: "Sindhi" },
  { id: "tamil", label: "Tamil" },
  { id: "telugu", label: "Telugu" },
  { id: "urdu", label: "Urdu" },
] as const satisfies readonly ProfileOption[]

/**
 * Indian states and union territories.
 * Union territories are included so a creator in Delhi or Chandigarh can pick a real place.
 */
export const indianStateOptions = [
  { id: "andhra_pradesh", label: "Andhra Pradesh" },
  { id: "arunachal_pradesh", label: "Arunachal Pradesh" },
  { id: "assam", label: "Assam" },
  { id: "bihar", label: "Bihar" },
  { id: "chhattisgarh", label: "Chhattisgarh" },
  { id: "goa", label: "Goa" },
  { id: "gujarat", label: "Gujarat" },
  { id: "haryana", label: "Haryana" },
  { id: "himachal_pradesh", label: "Himachal Pradesh" },
  { id: "jharkhand", label: "Jharkhand" },
  { id: "karnataka", label: "Karnataka" },
  { id: "kerala", label: "Kerala" },
  { id: "madhya_pradesh", label: "Madhya Pradesh" },
  { id: "maharashtra", label: "Maharashtra" },
  { id: "manipur", label: "Manipur" },
  { id: "meghalaya", label: "Meghalaya" },
  { id: "mizoram", label: "Mizoram" },
  { id: "nagaland", label: "Nagaland" },
  { id: "odisha", label: "Odisha" },
  { id: "punjab", label: "Punjab" },
  { id: "rajasthan", label: "Rajasthan" },
  { id: "sikkim", label: "Sikkim" },
  { id: "tamil_nadu", label: "Tamil Nadu" },
  { id: "telangana", label: "Telangana" },
  { id: "tripura", label: "Tripura" },
  { id: "uttar_pradesh", label: "Uttar Pradesh" },
  { id: "uttarakhand", label: "Uttarakhand" },
  { id: "west_bengal", label: "West Bengal" },
  { id: "andaman_and_nicobar_islands", label: "Andaman and Nicobar Islands" },
  { id: "chandigarh", label: "Chandigarh" },
  { id: "dadra_and_nagar_haveli_and_daman_and_diu", label: "Dadra and Nagar Haveli and Daman and Diu" },
  { id: "delhi", label: "Delhi" },
  { id: "jammu_and_kashmir", label: "Jammu and Kashmir" },
  { id: "ladakh", label: "Ladakh" },
  { id: "lakshadweep", label: "Lakshadweep" },
  { id: "puducherry", label: "Puducherry" },
] as const satisfies readonly ProfileOption[]

export const categoryOptions = nicheOptions
export const contentTypeOptions = contentFormatOptions
