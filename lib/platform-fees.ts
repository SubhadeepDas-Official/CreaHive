/** Platform fee for a creator payout. The percent comes from platform settings. */

import { PLATFORM_COMMISSION_PERCENT } from "@/config/platform-settings"

export function feePaise(grossPaise: number) {
  return Math.round((grossPaise * PLATFORM_COMMISSION_PERCENT) / 100)
}

export function netPaise(grossPaise: number) {
  return grossPaise - feePaise(grossPaise)
}

/** Demo funding adds commission to the creator budget, using integer paise. */
export function campaignFunding(payPaise: number, spots: number) {
  // TODO: Decide whether commission is added on top or deducted from creator payouts.
  const creatorPayouts = payPaise * spots
  const platformFee = feePaise(creatorPayouts)
  return { creatorPayouts, platformFee, totalDue: creatorPayouts + platformFee }
}
