/** Shared reporting date ranges. Pass a server clock for deterministic mock screens. */
const day = 24 * 60 * 60 * 1000

export function inRange(iso: string, range: string, now?: number) {
  if (range === "any") return true
  const age = (now ?? Date.now()) - Date.parse(iso)
  if (range === "30") return age >= 0 && age <= 30 * day
  return age > 30 * day
}
