/** Platform fee for a creator payout. The percent comes from platform settings. */

import { PLATFORM_COMMISSION_PERCENT } from "@/config/platform-settings"

export function feePaise(grossPaise: number) {
  return Math.round((grossPaise * PLATFORM_COMMISSION_PERCENT) / 100)
}

export function netPaise(grossPaise: number) {
  return grossPaise - feePaise(grossPaise)
}
