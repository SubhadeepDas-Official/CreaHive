/**
 * Campaign limits shared by the form and the database.
 * MIN_PAY_PER_CREATOR_PAISE is also a CHECK on campaigns.pay_per_creator_paise.
 * Changing that number needs a new migration.
 */

/** ₹500. Stored as paise, same as starting_price_paise. */
export const MIN_PAY_PER_CREATOR_PAISE = 50_000

/** Not used until payouts are built. */
export const PLATFORM_COMMISSION_PERCENT = 15

/** Days a brand has to review a submission. */
export const DEFAULT_REVIEW_WINDOW_DAYS = 5

/** The most revision rounds a campaign can ask for. */
export const MAX_REVISION_ROUNDS = 3

/** Optional note on an application. */
export const MAX_CAMPAIGN_NOTE_LENGTH = 300
