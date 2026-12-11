/** Dates and counts for the screen. Money stays in lib/money.ts. */

const kolkataDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
})

const compactCount = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
})

/** A stored UTC timestamp, shown in India. */
export function formatKolkataDate(iso: string) {
  return kolkataDate.format(new Date(iso))
}

/** 8000 becomes 8K. Used for follower counts. */
export function formatFollowerCount(count: number) {
  return compactCount.format(count)
}
