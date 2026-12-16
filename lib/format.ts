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

/** datetime-local fields use IST explicitly, independently of the browser's zone. */
export function toKolkataInput(iso: string) {
  return new Date(Date.parse(iso) + 330 * 60_000).toISOString().slice(0, 16)
}

/** An IST wall-clock form value converted to the UTC timestamp expected by schemas. */
export function fromKolkataInput(value: string) {
  const date = new Date(`${value}:00+05:30`)
  return Number.isFinite(date.getTime()) ? date.toISOString() : ""
}

/** Reporting month labels use the same IST convention as date labels. */
export function formatKolkataMonth(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", month: "short", year: "2-digit" }).format(new Date(iso))
}

/** All chat times use IST, matching campaign dates. */
export function formatKolkataTime(iso: string) {
  // Node and Safari use different day-period casing/spacing; normalize for hydration.
  const parts = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true }).formatToParts(new Date(iso))
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find(part => part.type === type)?.value ?? ""
  return `${value("hour")}:${value("minute")} ${value("dayPeriod").toUpperCase()}`
}
export function formatConversationAge(iso: string, now: string) {
  const minutes = Math.max(0, Math.floor((Date.parse(now) - Date.parse(iso)) / 60_000))
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes} min`
  if (minutes < 1440) return `${Math.floor(minutes / 60)} hr`
  const days = Math.floor(minutes / 1440)
  return `${days} ${days === 1 ? "day" : "days"}`
}
