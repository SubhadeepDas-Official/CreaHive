"use client"

import { useState, type ReactNode } from "react"
import { DashboardViewAll } from "@/components/shared/dashboard-view-all"
import { PayoutPreview } from "@/features/creator/components/payout-preview"
import { routes } from "@/config/routes"
import { IndianRupee, Wallet } from "lucide-react"
import { glassPanel, inkPanel } from "@/components/shared/glass"
import { MonthlyAmountChart } from "@/components/shared/monthly-amount-chart"
import { ScrollMenu } from "@/components/shared/scroll-menu"
import { MONTH_LABELS as MONTHS } from "@/config/calendar"
import { formatPaise } from "@/lib/money"

/** Two home cards. The month list changes only the monthly card. The year list changes only the yearly total. */

export function EarningsCharts({
  years,
  monthPayouts,
  nowYear,
  nowMonth,
  paymentsEnabled,
}: {
  years: { year: number; months: number[] }[]
  monthPayouts: {
    month: number
    items: {
      brand: string
      campaign: string
      detail: string
      netPaise: number
    }[]
  }[]
  nowYear: number
  nowMonth: number
  paymentsEnabled: boolean
}) {
  const sorted = [...years].sort((a, b) => b.year - a.year)
  const current = sorted.find((item) => item.year === nowYear) ?? sorted[0]
  const [year, setYear] = useState(current?.year ?? nowYear)
  const [monthIndex, setMonthIndex] = useState(
    Math.min(Math.max(nowMonth - 1, 0), 11)
  )
  const selected = sorted.find((item) => item.year === year) ?? sorted[0]
  if (!current || !selected) return null

  const monthNet = current.months[monthIndex] ?? 0
  const priorYear = sorted.find((item) => item.year === current.year - 1)
  const earlierNet =
    monthIndex > 0
      ? (current.months[monthIndex - 1] ?? 0)
      : (priorYear?.months[11] ?? 0)
  const monthChange = changeFrom(monthNet, earlierNet)
  const payouts =
    monthPayouts.find((item) => item.month === monthIndex + 1)?.items ?? []
  const yearNet = sum(selected.months)
  const prior = sorted.find((item) => item.year === selected.year - 1)
  const yearChange = changeFrom(yearNet, prior ? sum(prior.months) : 0)
  const monthLabel = monthTitle(paymentsEnabled, monthIndex === nowMonth - 1, MONTHS[monthIndex])
  const yearCaption = paymentsEnabled ? `Paid in ${selected.year}` : `Agreed in ${selected.year}`

  return (
    <section className="grid gap-3">
      <h2 className="text-lg font-semibold">Earnings</h2>
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartCard
          icon={<Wallet size={16} aria-hidden />}
          label={monthLabel}
          value={formatPaise(monthNet)}
          trend={`${monthChange.text} from last month`}
          up={monthChange.up}
          tone="glass"
          detail={<PayoutPreview items={payouts} emptyLabel={paymentsEnabled ? "No payouts this month." : "No agreed pay this month."} />}
          menu={
            <ScrollMenu
              label="Month"
              items={monthItems()}
              value={String(monthIndex)}
              onChange={(id) => setMonthIndex(Number(id))}
            />
          }
        />
        <ChartCard
          icon={<IndianRupee size={16} aria-hidden />}
          label={paymentsEnabled ? "Total earned" : "Agreed pay"}
          value={formatPaise(yearNet)}
          trend={
            prior ? `${yearChange.text} from last year` : yearCaption
          }
          up={yearChange.up}
          months={selected.months}
          tone="ink"
          menu={
            <ScrollMenu
              label="Year"
              items={sorted.map((item) => ({
                id: String(item.year),
                label: String(item.year),
              }))}
              value={String(selected.year)}
              onChange={(id) => setYear(Number(id))}
            />
          }
        />
      </div>
    </section>
  )
}

function monthItems() {
  return MONTHS.map((label, index) => ({ id: String(index), label }))
}

function ChartCard({
  icon,
  label,
  value,
  trend,
  up,
  months,
  labels,
  activeIndex,
  tone,
  menu,
  detail,
}: {
  icon: ReactNode
  label: string
  value: string
  trend: string
  up: boolean
  months?: number[]
  labels?: string[]
  activeIndex?: number
  tone: "glass" | "ink"
  menu: ReactNode
  detail?: ReactNode
}) {
  const shell = tone === "ink" ? inkPanel : glassPanel
  const amount = tone === "ink" ? "text-hive-lime" : ""
  return (
    <article
      className={`relative ${detail ? "grid grid-cols-[minmax(0,1fr)_4.5rem] items-start" : "flex items-center"} gap-3 p-4 ${shell}`}
    >
      <div className={detail ? "min-w-0" : "w-max max-w-[42%] shrink-0"}>
        <span className="grid size-8 place-items-center rounded-xl bg-hive-lime text-zinc-950">
          {icon}
        </span>
        <p className="mt-2 text-xs font-medium uppercase tracking-wide opacity-70">
          {label}
        </p>
        <p className={`mt-1 text-2xl font-semibold tracking-tight ${amount}`}>
          {value}
        </p>
        <p
          className={`mt-1 text-xs font-medium ${up ? "text-hive-lime" : "text-rose-400"}`}
        >
          {trend}
        </p>
        <DashboardViewAll
          href={routes.creatorEarnings}
          label="View all earnings"
        />
      </div>
      {!detail && (
        <div className="min-w-0 flex-1 pr-20">
          <MonthlyAmountChart
            values={months ?? []}
            labels={labels}
            activeIndex={activeIndex}
          />
        </div>
      )}
      {detail ? <div className="col-span-2 min-w-0">{detail}</div> : null}
      <div
        className={
          detail
            ? "col-start-2 row-start-1 h-32 w-[4.5rem]"
            : "absolute top-[5%] right-4 bottom-[5%] w-[4.5rem]"
        }
      >
        {menu}
      </div>
    </article>
  )
}

function monthTitle(paymentsOn: boolean, isCurrent: boolean, month: string) {
  if (!paymentsOn) return isCurrent ? "Agreed this month" : `Agreed in ${month}`
  return isCurrent ? "Earned this month" : `Earned in ${month}`
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0)
}

function changeFrom(current: number, previous: number) {
  if (previous <= 0)
    return { text: current > 0 ? "New" : "No change", up: current >= previous }
  const pct = Math.round(((current - previous) * 1000) / previous) / 10
  const sign = pct > 0 ? "+" : ""
  return { text: `${sign}${pct}%`, up: pct >= 0 }
}
