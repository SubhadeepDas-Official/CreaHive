"use client"

/** A selected year changes the total and all twelve monthly points together. */
import { DashboardViewAll } from "@/components/shared/dashboard-view-all"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { routes } from "@/config/routes"
import { useState } from "react"
import { MonthlyAmountChart } from "@/components/shared/monthly-amount-chart"
import { ScrollMenu } from "@/components/shared/scroll-menu"
import { glassPanel } from "@/components/shared/glass"
import { MONTH_LABELS } from "@/config/calendar"
import { formatPaise } from "@/lib/money"
import type { BrandSpendingYear } from "@/features/brand/types"

export function TotalSpentCard({ years, caption = "Funded budgets including fees" }: { years: BrandSpendingYear[]; caption?: string }) {
  const { href } = useBrandUI()
  const [year, setYear] = useState(years[0]?.year)
  const selected = years.find((item) => item.year === year) ?? years[0]
  if (!selected) return null
  return (
    <section
      aria-labelledby="total-spent-heading"
      className={`grid min-w-0 gap-4 p-4 ${glassPanel}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="total-spent-heading" className="text-lg font-semibold">
            Total spent
          </h2>
          <p
            className="mt-1 text-2xl font-semibold text-hive-lime"
            aria-live="polite"
            aria-label={`Total spent in ${selected.year}`}
          >
            {formatPaise(selected.totalPaise)}
          </p>
        </div>
        <p className="text-xs text-white/65">
          {selected.year} · {caption}
        </p>
      </div>
      <div className="flex min-w-0 items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-white/65">Amount (₹)</p>
          <div className="pb-2" aria-label="Monthly spending chart">
            <div>
              <MonthlyAmountChart
                values={selected.monthsPaise}
                currencyAxis
                className="h-56"
                ariaLabel={`Spending by month in ${selected.year}`}
              />
            </div>
          </div>
          <p className="mt-1 text-center text-xs text-white/65">Month</p>
        </div>
        <aside
          className="flex w-16 shrink-0 flex-col gap-2"
          aria-label="Select spending year"
        >
          <p className="text-center text-xs font-semibold">Year</p>
          <div className="h-[220px]">
            <ScrollMenu
              label="Spending year"
              comfortable
              items={years.map((item) => ({
                id: String(item.year),
                label: String(item.year),
              }))}
              value={String(selected.year)}
              onChange={(id) => setYear(Number(id))}
            />
          </div>
        </aside>
      </div>
      <p className="text-xs text-white/65">
        {selected.totalPaise === 0
          ? `No spending recorded in ${selected.year}.`
          : `Monthly campaign funding for ${selected.year}.`}
      </p>
      <DashboardViewAll
        href={href(routes.brandAnalytics)}
        label="View all spending"
      />
      <table className="sr-only">
        <caption>Monthly spending in {selected.year}</caption>
        <thead>
          <tr>
            <th>Month</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {MONTH_LABELS.map((month, index) => (
            <tr key={month}>
              <th scope="row">{month}</th>
              <td>{formatPaise(selected.monthsPaise[index])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
