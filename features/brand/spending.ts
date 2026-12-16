/** Group funded campaign budgets by IST month; payout rows would double-count spend. */
import { toKolkataInput } from "@/lib/format"
import type { BrandData, BrandSpendingYear } from "@/features/brand/types"

export function brandYearlySpending(data: BrandData): BrandSpendingYear[] {
  const currentYear = Number(toKolkataInput(data.now).slice(0, 4))
  const funded = data.transactions
    .filter((item) => item.kind === "funding")
    .map((item) => {
      const local = toKolkataInput(item.at)
      return {
        year: Number(local.slice(0, 4)),
        month: Number(local.slice(5, 7)) - 1,
        amount: item.grossPaise,
      }
    })
  const firstYear = Math.min(
    currentYear,
    data.brand.founded_year,
    ...funded.map((item) => item.year)
  )
  const lastYear = Math.max(currentYear, ...funded.map((item) => item.year))
  const years = new Map<number, BrandSpendingYear>()
  for (let year = lastYear; year >= firstYear; year--) {
    years.set(year, { year, monthsPaise: Array(12).fill(0), totalPaise: 0 })
  }
  for (const item of funded) {
    const series = years.get(item.year)
    if (!series) continue
    series.monthsPaise[item.month] += item.amount
    series.totalPaise += item.amount
  }
  return Array.from(years.values())
}
