/** Limits and labels for the onboarding screens. */

export const CREATOR_BIO_MAX = 150
export const BRAND_DESCRIPTION_MAX = 120
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024
export const AVATAR_BUCKET = "avatars"
export const LOGO_BUCKET = "logos"
export const profileImageBuckets = [AVATAR_BUCKET, LOGO_BUCKET] as const

export type ProfileImageBucket = (typeof profileImageBuckets)[number]

export const onboardingCopy = {
  photoPlaceholder: "Add photo",
  logoPlaceholder: "Add logo",
  photoTooBig: "That photo is larger than 2 MB.",
  photoWrongType: "Use a JPEG, PNG, or WebP photo.",
  photoFailed: "The photo did not upload. Try again.",
  saveFailed: "We couldn't save your profile. Check the fields and try again.",
  notReady: "Onboarding isn't ready yet. Run the new SQL, then refresh.",
  brandSoon: "Brand onboarding is next. This account can continue once that form is ready.",
  priceInvalid: "Enter a whole number of rupees.",
  daysInvalid: "Enter how many days you need, as a whole number.",
  followersInvalid: "Enter your follower count as a whole number.",
  linkMissing: "Add a sample link that starts with https://.",
} as const
